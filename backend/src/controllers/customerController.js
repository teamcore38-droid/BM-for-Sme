const prisma = require('../config/prisma');
const { makeReference } = require('../utils/reference');

// ---------- Customers ----------
exports.list = async (req, res, next) => {
  try {
    const { search } = req.query;
    const where = search
      ? { OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { country: { contains: search, mode: 'insensitive' } },
        ] }
      : {};
    const customers = await prisma.customer.findMany({
      where,
      include: { _count: { select: { salesOrders: true, invoices: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(customers);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        salesOrders: { orderBy: { orderDate: 'desc' }, include: { items: true } },
        invoices: { orderBy: { issueDate: 'desc' } },
        communications: { orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } } } },
        transactions: { orderBy: { date: 'desc' } },
      },
    });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.creditLimit !== undefined) data.creditLimit = Number(data.creditLimit);
    if (data.balance !== undefined) data.balance = Number(data.balance);
    const customer = await prisma.customer.create({ data });
    res.status(201).json(customer);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.creditLimit !== undefined) data.creditLimit = Number(data.creditLimit);
    if (data.balance !== undefined) data.balance = Number(data.balance);
    const customer = await prisma.customer.update({ where: { id: Number(req.params.id) }, data });
    res.json(customer);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    await prisma.customer.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Customer deleted' });
  } catch (err) { next(err); }
};

// ---------- Communication logs ----------
exports.addCommunication = async (req, res, next) => {
  try {
    const customerId = Number(req.params.id);
    const { subject, note } = req.body;
    const log = await prisma.communicationLog.create({
      data: { customerId, subject, note, userId: req.user.id },
      include: { user: { select: { name: true } } },
    });
    res.status(201).json(log);
  } catch (err) { next(err); }
};

// ---------- Sales Orders ----------
exports.listSOs = async (req, res, next) => {
  try {
    const sos = await prisma.salesOrder.findMany({
      include: { customer: { select: { name: true } }, items: true },
      orderBy: { orderDate: 'desc' },
    });
    res.json(sos);
  } catch (err) { next(err); }
};

exports.createSO = async (req, res, next) => {
  try {
    const { customerId, items = [] } = req.body;
    const total = items.reduce((s, i) => s + Number(i.quantity) * Number(i.unitPrice), 0);
    const so = await prisma.salesOrder.create({
      data: {
        reference: makeReference('SO'),
        customerId: Number(customerId),
        totalAmount: total,
        userId: req.user.id,
        items: { create: items.map((i) => ({ productId: Number(i.productId), quantity: Number(i.quantity), unitPrice: Number(i.unitPrice) })) },
      },
      include: { items: true, customer: true },
    });
    res.status(201).json(so);
  } catch (err) { next(err); }
};

exports.updateSOStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const so = await prisma.salesOrder.findUnique({ where: { id }, include: { items: true } });
    if (!so) return res.status(404).json({ message: 'Sales order not found' });

    // When fulfilled, deduct stock.
    if (status === 'FULFILLED' && so.status !== 'FULFILLED') {
      for (const it of so.items) {
        const p = await prisma.product.findUnique({ where: { id: it.productId } });
        if (p.stockQty < it.quantity) {
          return res.status(400).json({ message: `Insufficient stock for ${p.name}` });
        }
      }
      await prisma.$transaction(
        so.items.flatMap((it) => [
          prisma.product.update({ where: { id: it.productId }, data: { stockQty: { decrement: it.quantity } } }),
          prisma.inventoryLog.create({ data: { productId: it.productId, type: 'STOCK_OUT', quantity: it.quantity, reason: `SO ${so.reference} fulfilled`, userId: req.user.id } }),
        ])
      );
    }
    const updated = await prisma.salesOrder.update({ where: { id }, data: { status }, include: { items: true, customer: true } });
    res.json(updated);
  } catch (err) { next(err); }
};

exports.deleteSO = async (req, res, next) => {
  try {
    await prisma.salesOrder.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Sales order deleted' });
  } catch (err) { next(err); }
};

// ---------- Invoices ----------
exports.listInvoices = async (req, res, next) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: { customer: { select: { name: true } } },
      orderBy: { issueDate: 'desc' },
    });
    res.json(invoices);
  } catch (err) { next(err); }
};

exports.createInvoice = async (req, res, next) => {
  try {
    const { customerId, salesOrderId, amount, dueDate } = req.body;
    const invoice = await prisma.invoice.create({
      data: {
        reference: makeReference('INV'),
        customerId: Number(customerId),
        salesOrderId: salesOrderId ? Number(salesOrderId) : null,
        amount: Number(amount),
        dueDate: dueDate ? new Date(dueDate) : null,
      },
      include: { customer: true },
    });
    res.status(201).json(invoice);
  } catch (err) { next(err); }
};

exports.recordPayment = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { amount } = req.body;
    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    const paidAmount = Number(invoice.paidAmount) + Number(amount);
    let status = 'PARTIAL';
    if (paidAmount >= Number(invoice.amount)) status = 'PAID';
    else if (paidAmount <= 0) status = 'UNPAID';
    const updated = await prisma.invoice.update({
      where: { id },
      data: { paidAmount, status },
      include: { customer: true },
    });
    res.json(updated);
  } catch (err) { next(err); }
};
