import express from 'express';
import prisma from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/inventory - List inventory items with optional category/lowStock filters
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { category, lowStock, search } = req.query;

    const where = {};
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { supplierName: { contains: search } }
      ];
    }

    let items = await prisma.inventoryItem.findMany({
      where,
      include: {
        usageLogs: {
          take: 5,
          orderBy: { usedAt: 'desc' },
          include: { department: true, patient: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    if (lowStock === 'true') {
      items = items.filter(item => item.stockQuantity <= item.reorderThreshold);
    }

    res.json(items);
  } catch (error) {
    next(error);
  }
});

// POST /api/inventory - Add item
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const {
      name,
      category,
      stockQuantity,
      reorderThreshold,
      unit,
      unitPrice,
      supplierName,
      supplierContact
    } = req.body;

    if (!name || !category || stockQuantity === undefined || !unit || unitPrice === undefined || !supplierName) {
      return res.status(400).json({ message: 'Name, category, stockQuantity, unit, unitPrice, and supplierName are required.' });
    }

    const item = await prisma.inventoryItem.create({
      data: {
        name,
        category,
        stockQuantity: parseInt(stockQuantity, 10),
        reorderThreshold: parseInt(reorderThreshold || 10, 10),
        unit,
        unitPrice: parseFloat(unitPrice),
        supplierName,
        supplierContact: supplierContact || null
      }
    });

    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
});

// PUT /api/inventory/:id - Update item
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const {
      name,
      category,
      stockQuantity,
      reorderThreshold,
      unit,
      unitPrice,
      supplierName,
      supplierContact
    } = req.body;

    const item = await prisma.inventoryItem.update({
      where: { id: req.params.id },
      data: {
        name,
        category,
        stockQuantity: stockQuantity !== undefined ? parseInt(stockQuantity, 10) : undefined,
        reorderThreshold: reorderThreshold !== undefined ? parseInt(reorderThreshold, 10) : undefined,
        unit,
        unitPrice: unitPrice !== undefined ? parseFloat(unitPrice) : undefined,
        supplierName,
        supplierContact
      }
    });

    res.json(item);
  } catch (error) {
    next(error);
  }
});

// POST /api/inventory/usage - Record item usage (deducts stock)
router.post('/usage', authenticateToken, async (req, res, next) => {
  try {
    const { itemId, quantityUsed, departmentId, patientId, notes } = req.body;

    if (!itemId || !quantityUsed || parseInt(quantityUsed, 10) <= 0) {
      return res.status(400).json({ message: 'Valid itemId and positive quantityUsed are required.' });
    }

    const qty = parseInt(quantityUsed, 10);
    const item = await prisma.inventoryItem.findUnique({ where: { id: itemId } });

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    if (item.stockQuantity < qty) {
      return res.status(400).json({ 
        message: `Insufficient stock. Current stock is ${item.stockQuantity} ${item.unit}. Requested: ${qty}.` 
      });
    }

    // Deduct stock and log usage in transaction
    const [usageLog, updatedItem] = await prisma.$transaction([
      prisma.inventoryUsage.create({
        data: {
          itemId,
          quantityUsed: qty,
          departmentId: departmentId || null,
          patientId: patientId || null,
          notes: notes || null
        },
        include: {
          item: true,
          department: true,
          patient: true
        }
      }),
      prisma.inventoryItem.update({
        where: { id: itemId },
        data: {
          stockQuantity: item.stockQuantity - qty
        }
      })
    ]);

    res.status(201).json({ usageLog, updatedStock: updatedItem.stockQuantity });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/inventory/:id
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    await prisma.inventoryItem.delete({ where: { id: req.params.id } });
    res.json({ message: 'Inventory item deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
