import express from 'express';
import prisma from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/departments
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const departments = await prisma.department.findMany({
      include: {
        _count: {
          select: { staff: true }
        }
      },
      orderBy: { name: 'asc' }
    });
    res.json(departments);
  } catch (error) {
    next(error);
  }
});

// POST /api/departments
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Department name is required' });
    }
    const dept = await prisma.department.create({
      data: { name, description }
    });
    res.status(201).json(dept);
  } catch (error) {
    next(error);
  }
});

export default router;
