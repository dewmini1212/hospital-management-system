import express from 'express';
import prisma from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', authenticateToken, async (req, res, next) => {
  try {
    // 1. Patient Occupancy Metrics
    const totalPatients = await prisma.patient.count();
    const admittedPatients = await prisma.patient.count({ where: { status: 'ADMITTED' } });
    const outpatientCount = await prisma.patient.count({ where: { status: 'OUTPATIENT' } });
    const totalBeds = 50; // Standard total bed capacity metric
    const occupancyRate = Math.round((admittedPatients / totalBeds) * 100);

    // 2. Billing & Revenue Metrics
    const invoices = await prisma.invoice.findMany();
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const paidRevenue = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    const pendingRevenue = totalRevenue - paidRevenue;

    // 3. Staff Metrics
    const totalStaff = await prisma.staff.count();
    const morningShift = await prisma.staff.count({ where: { shift: 'MORNING', isAvailable: true } });
    const eveningShift = await prisma.staff.count({ where: { shift: 'EVENING', isAvailable: true } });
    const nightShift = await prisma.staff.count({ where: { shift: 'NIGHT', isAvailable: true } });

    // 4. Low-Stock Inventory Alerts
    const allInventory = await prisma.inventoryItem.findMany();
    const lowStockItems = allInventory.filter(item => item.stockQuantity <= item.reorderThreshold);

    // 5. Today's Appointments
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayAppointments = await prisma.appointment.findMany({
      where: {
        date: { gte: todayStart, lte: todayEnd }
      },
      include: {
        patient: true,
        doctor: true
      },
      orderBy: { date: 'asc' }
    });

    // 6. Recent Invoices
    const recentInvoices = await prisma.invoice.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { patient: true }
    });

    res.json({
      metrics: {
        patients: {
          total: totalPatients,
          admitted: admittedPatients,
          outpatient: outpatientCount,
          occupancyRate,
          totalBeds
        },
        revenue: {
          total: totalRevenue,
          paid: paidRevenue,
          pending: pendingRevenue
        },
        staff: {
          total: totalStaff,
          morningOnDuty: morningShift,
          eveningOnDuty: eveningShift,
          nightOnDuty: nightShift
        },
        inventory: {
          totalItems: allInventory.length,
          lowStockCount: lowStockItems.length,
          lowStockItems
        }
      },
      todayAppointments,
      recentInvoices
    });
  } catch (error) {
    next(error);
  }
});

export default router;
