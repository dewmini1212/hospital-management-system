import express from 'express';
import prisma from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

const generateInvoiceNumber = async () => {
  const count = await prisma.invoice.count();
  const nextNum = 10001 + count;
  return `INV-${nextNum}`;
};

// GET /api/billing - List invoices
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { status, patientId, search } = req.query;

    const where = {};
    if (status) where.status = status;
    if (patientId) where.patientId = patientId;
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search } },
        { patient: { name: { contains: search } } },
        { patient: { patientCode: { contains: search } } }
      ];
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        patient: true,
        items: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(invoices);
  } catch (error) {
    next(error);
  }
});

// GET /api/billing/:id - Single invoice
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: req.params.id },
      include: {
        patient: true,
        items: true
      }
    });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    next(error);
  }
});

// POST /api/billing - Create invoice
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const {
      patientId,
      items, // Array of { description, category, quantity, unitPrice }
      paymentMethod,
      insuranceClaim,
      insuranceProvider,
      claimAmount,
      paidAmount = 0
    } = req.body;

    if (!patientId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Patient and at least one item are required.' });
    }

    const formattedItems = items.map(item => {
      const qty = parseInt(item.quantity || 1, 10);
      const price = parseFloat(item.unitPrice || 0);
      return {
        description: item.description,
        category: item.category || 'CONSULTATION',
        quantity: qty,
        unitPrice: price,
        amount: qty * price
      };
    });

    const totalAmount = formattedItems.reduce((sum, item) => sum + item.amount, 0);
    const initialPaid = parseFloat(paidAmount || 0);

    let status = 'PENDING';
    if (initialPaid >= totalAmount) {
      status = 'PAID';
    } else if (initialPaid > 0) {
      status = 'PARTIAL';
    }

    const invoiceNumber = await generateInvoiceNumber();

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        patientId,
        totalAmount,
        paidAmount: initialPaid,
        status,
        paymentMethod: paymentMethod || null,
        insuranceClaim: Boolean(insuranceClaim),
        insuranceProvider: insuranceProvider || null,
        claimAmount: claimAmount ? parseFloat(claimAmount) : null,
        items: {
          create: formattedItems
        }
      },
      include: {
        patient: true,
        items: true
      }
    });

    res.status(201).json(invoice);
  } catch (error) {
    next(error);
  }
});

// PUT /api/billing/:id/payment - Record payment
router.put('/:id/payment', authenticateToken, async (req, res, next) => {
  try {
    const { amount, paymentMethod } = req.body;

    const invoice = await prisma.invoice.findUnique({ where: { id: req.params.id } });
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    const addAmount = parseFloat(amount || 0);
    const newPaidAmount = invoice.paidAmount + addAmount;
    
    let newStatus = 'PENDING';
    if (newPaidAmount >= invoice.totalAmount) {
      newStatus = 'PAID';
    } else if (newPaidAmount > 0) {
      newStatus = 'PARTIAL';
    }

    const updated = await prisma.invoice.update({
      where: { id: req.params.id },
      data: {
        paidAmount: newPaidAmount,
        status: newStatus,
        paymentMethod: paymentMethod || invoice.paymentMethod
      },
      include: {
        patient: true,
        items: true
      }
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/billing/:id
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    await prisma.invoice.delete({ where: { id: req.params.id } });
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
