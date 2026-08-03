import express from 'express';
import prisma from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/appointments
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { doctorId, patientId, status, date } = req.query;

    const where = {};
    if (doctorId) where.doctorId = doctorId;
    if (patientId) where.patientId = patientId;
    if (status) where.status = status;
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      where.date = { gte: startDate, lte: endDate };
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: true,
        doctor: {
          include: { department: true }
        }
      },
      orderBy: { date: 'asc' }
    });

    res.json(appointments);
  } catch (error) {
    next(error);
  }
});

// POST /api/appointments - Schedule appointment
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { patientId, doctorId, date, reason, notes } = req.body;

    if (!patientId || !doctorId || !date || !reason) {
      return res.status(400).json({ message: 'Patient, Doctor, Date, and Reason are required.' });
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId,
        date: new Date(date),
        reason,
        notes: notes || null,
        status: 'SCHEDULED'
      },
      include: {
        patient: true,
        doctor: { include: { department: true } }
      }
    });

    res.status(201).json(appointment);
  } catch (error) {
    next(error);
  }
});

// PUT /api/appointments/:id - Update status or details
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { date, reason, notes, status } = req.body;

    const updated = await prisma.appointment.update({
      where: { id: req.params.id },
      data: {
        ...(date && { date: new Date(date) }),
        ...(reason && { reason }),
        ...(notes !== undefined && { notes }),
        ...(status && { status })
      },
      include: {
        patient: true,
        doctor: { include: { department: true } }
      }
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/appointments/:id
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    await prisma.appointment.delete({ where: { id: req.params.id } });
    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
