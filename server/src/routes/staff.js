import express from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import { authenticateToken, requireRoles } from '../middleware/auth.js';

const router = express.Router();

// GET /api/staff - List staff members
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { role, departmentId, search } = req.query;

    const where = {};
    if (role) where.role = role;
    if (departmentId) where.departmentId = departmentId;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
        { specialization: { contains: search } }
      ];
    }

    const staff = await prisma.staff.findMany({
      where,
      include: {
        department: true,
        user: {
          select: { id: true, email: true, role: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(staff);
  } catch (error) {
    next(error);
  }
});

// GET /api/staff/:id - Get single staff details
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const staffMember = await prisma.staff.findUnique({
      where: { id: req.params.id },
      include: {
        department: true,
        user: { select: { id: true, email: true, role: true } },
        appointments: {
          include: { patient: true },
          orderBy: { date: 'desc' },
          take: 10
        }
      }
    });

    if (!staffMember) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    res.json(staffMember);
  } catch (error) {
    next(error);
  }
});

// POST /api/staff - Create new staff (Admin/Manager)
router.post('/', authenticateToken, requireRoles('ADMIN'), async (req, res, next) => {
  try {
    const {
      name,
      role,
      departmentId,
      specialization,
      phone,
      email,
      shift,
      createUserAccount,
      password
    } = req.body;

    if (!name || !role || !email || !phone) {
      return res.status(400).json({ message: 'Name, role, email, and phone are required.' });
    }

    let userId = null;

    if (createUserAccount) {
      if (!password) {
        return res.status(400).json({ message: 'Password is required when creating a user account.' });
      }

      const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
      if (existingUser) {
        return res.status(400).json({ message: 'User account with this email already exists.' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          password: hashedPassword,
          name,
          role: role === 'SUPPORT' ? 'RECEPTIONIST' : role
        }
      });
      userId = user.id;
    }

    const newStaff = await prisma.staff.create({
      data: {
        name,
        role,
        departmentId: departmentId || null,
        specialization: specialization || null,
        phone,
        email,
        shift: shift || 'MORNING',
        userId
      },
      include: {
        department: true,
        user: { select: { id: true, email: true, role: true } }
      }
    });

    res.status(201).json(newStaff);
  } catch (error) {
    next(error);
  }
});

// PUT /api/staff/:id - Update staff
router.put('/:id', authenticateToken, requireRoles('ADMIN'), async (req, res, next) => {
  try {
    const { name, role, departmentId, specialization, phone, email, shift, isAvailable } = req.body;

    const updatedStaff = await prisma.staff.update({
      where: { id: req.params.id },
      data: {
        name,
        role,
        departmentId: departmentId || null,
        specialization: specialization || null,
        phone,
        email,
        shift,
        isAvailable
      },
      include: {
        department: true,
        user: { select: { id: true, email: true, role: true } }
      }
    });

    res.json(updatedStaff);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/staff/:id - Remove staff
router.delete('/:id', authenticateToken, requireRoles('ADMIN'), async (req, res, next) => {
  try {
    const staff = await prisma.staff.findUnique({ where: { id: req.params.id } });
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    if (staff.userId) {
      await prisma.user.delete({ where: { id: staff.userId } }).catch(() => {});
    }

    await prisma.staff.delete({ where: { id: req.params.id } });

    res.json({ message: 'Staff member deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
