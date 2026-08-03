import express from 'express';
import prisma from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Utility helper to generate unique patient code (e.g. PAT-1001)
const generatePatientCode = async () => {
  const count = await prisma.patient.count();
  const nextNum = 1001 + count;
  return `PAT-${nextNum}`;
};

// GET /api/patients - List patients
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { status, search } = req.query;

    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { patientCode: { contains: search } },
        { phone: { contains: search } },
        { roomNumber: { contains: search } }
      ];
    }

    const patients = await prisma.patient.findMany({
      where,
      include: {
        appointments: {
          take: 1,
          orderBy: { date: 'desc' },
          include: { doctor: true }
        },
        invoices: {
          select: { id: true, status: true, totalAmount: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(patients);
  } catch (error) {
    next(error);
  }
});

// GET /api/patients/:id - Patient details with history, appointments, invoices, inventory usages
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { id: req.params.id },
      include: {
        appointments: {
          include: { doctor: { include: { department: true } } },
          orderBy: { date: 'desc' }
        },
        invoices: {
          include: { items: true },
          orderBy: { createdAt: 'desc' }
        },
        inventoryUsages: {
          include: { item: true, department: true },
          orderBy: { usedAt: 'desc' }
        }
      }
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json(patient);
  } catch (error) {
    next(error);
  }
});

// POST /api/patients - Register new patient
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const {
      name,
      age,
      gender,
      phone,
      email,
      address,
      medicalHistory,
      status,
      roomNumber
    } = req.body;

    if (!name || age === undefined || !gender || !phone) {
      return res.status(400).json({ message: 'Name, age, gender, and phone are required.' });
    }

    const patientCode = await generatePatientCode();

    const admissionDate = (status === 'ADMITTED') ? new Date() : null;

    const patient = await prisma.patient.create({
      data: {
        patientCode,
        name,
        age: parseInt(age, 10),
        gender,
        phone,
        email: email || null,
        address: address || null,
        medicalHistory: medicalHistory || null,
        status: status || 'OUTPATIENT',
        roomNumber: roomNumber || null,
        admissionDate
      }
    });

    res.status(201).json(patient);
  } catch (error) {
    next(error);
  }
});

// PUT /api/patients/:id - Update patient status, info, room, admission/discharge
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const {
      name,
      age,
      gender,
      phone,
      email,
      address,
      medicalHistory,
      status,
      roomNumber
    } = req.body;

    const existing = await prisma.patient.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    let admissionDate = existing.admissionDate;
    let dischargeDate = existing.dischargeDate;

    if (status === 'ADMITTED' && existing.status !== 'ADMITTED') {
      admissionDate = new Date();
      dischargeDate = null;
    } else if (status === 'DISCHARGED' && existing.status !== 'DISCHARGED') {
      dischargeDate = new Date();
    } else if (status === 'OUTPATIENT') {
      roomNumber = null;
    }

    const updated = await prisma.patient.update({
      where: { id: req.params.id },
      data: {
        name,
        age: age !== undefined ? parseInt(age, 10) : existing.age,
        gender,
        phone,
        email,
        address,
        medicalHistory,
        status,
        roomNumber,
        admissionDate,
        dischargeDate
      }
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/patients/:id
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    await prisma.patient.delete({ where: { id: req.params.id } });
    res.json({ message: 'Patient record deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
