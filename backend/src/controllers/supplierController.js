const prisma = require('../config/prisma');
const { makeReference } = require('../utils/reference');

// ---------- Suppliers ----------
exports.list = async (req, res, next) => {
  try {
    const { search } = req.query;
    const where = search
      ? { OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { country: { contains: search, mode: 'insensitive' } },
        ] }
      : {};
    const suppliers = await prisma.supplier.findMany({
      where,
      include: { _count: { select: { purchaseOrders: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(suppliers);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const supplier = await prisma.supplier.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        purchaseOrders: { orderBy: { orderDate: 'desc' }, include: { items: true } },
        transactions: { orderBy: { date: 'desc' } },
      },
    });
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' });

    // Performance metrics
    const pos = supplier.purchaseOrders;
    const received = pos.filter((p) => p.status === 'RECEIVED' && p.deliveredDate && p.expectedDate);
    const onTime = received.filter((p) => new Date(p.deliveredDate) <= new Date(p.expectedDate));
    const metrics = {
      totalOrders: pos.length,
      onTimeDeliveryRate: received.length ? Math.round((onTime.length / received.length) * 100) : null,
      outstandingBalance: pos
        .filter((p) => ['PENDING', 'APPROVED'].includes(p.status))
        .reduce((s, p) => s + Number(p.totalAmount), 0),
    };
    res.json({ ...supplier, metrics });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const supplier = await prisma.supplier.create({ data: req.body });
    res.status(201).json(supplier);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const supplier = await prisma.supplier.update({ where: { id: Number(req.params.id) }, data: req.body });
    res.json(supplier);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    await prisma.supplier.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Supplier deleted' });
  } catch (err) { next(err); }
};

// ---------- Purchase Orders ----------
exports.listPOs = async (req, res, next) => {
  try {
    const pos = await prisma.purchaseOrder.findMany({
      include: { supplier: { select: { name: true } }, items: true },
      orderBy: { orderDate: 'desc' },
    });
    res.json(pos);
  } catch (err) { next(err); }
};

exports.createPO = async (req, res, next) => {
  try {
    const { supplierId, expectedDate, items = [] } = req.body;
    const total = items.reduce((s, i) => s + Number(i.quantity) * Number(i.unitPrice), 0);
    const po = await prisma.purchaseOrder.create({
      data: {
        reference: makeReference('PO'),
        supplierId: Number(supplierId),
        expectedDate: expectedDate ? new Date(expectedDate) : null,
        totalAmount: total,
        userId: req.user.id,
        items: { create: items.map((i) => ({ productId: Number(i.productId), quantity: Number(i.quantity), unitPrice: Number(i.unitPrice) })) },
      },
      include: { items: true, supplier: true },
    });
    res.status(201).json(po);
  } catch (err) { next(err); }
};

exports.updatePOStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const po = await prisma.purchaseOrder.findUnique({ where: { id }, include: { items: true } });
    if (!po) return res.status(404).json({ message: 'Purchase order not found' });

    const data = { status };
    // When received, add stock for each item and stamp delivery date.
    if (status === 'RECEIVED' && po.status !== 'RECEIVED') {
      data.deliveredDate = new Date();
      await prisma.$transaction([
        ...po.items.flatMap((it) => [
          prisma.product.update({ where: { id: it.productId }, data: { stockQty: { increment: it.quantity } } }),
          prisma.inventoryLog.create({ data: { productId: it.productId, type: 'STOCK_IN', quantity: it.quantity, reason: `PO ${po.reference} received`, userId: req.user.id } }),
        ]),
      ]);
    }
    const updated = await prisma.purchaseOrder.update({ where: { id }, data, include: { items: true, supplier: true } });
    res.json(updated);
  } catch (err) { next(err); }
};

exports.deletePO = async (req, res, next) => {
  try {
    await prisma.purchaseOrder.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Purchase order deleted' });
  } catch (err) { next(err); }
};
