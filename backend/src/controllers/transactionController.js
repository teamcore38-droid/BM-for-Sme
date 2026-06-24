const path = require('path');
const prisma = require('../config/prisma');
const { makeReference } = require('../utils/reference');
const { generateTradeDocument } = require('../utils/pdf');

// ---------- Transactions ----------
exports.list = async (req, res, next) => {
  try {
    const { type, status, country } = req.query;
    const where = {};
    if (type) where.type = type;
    if (status) where.status = status;
    if (country) {
      where.OR = [
        { countryOrigin: { contains: country, mode: 'insensitive' } },
        { countryDest: { contains: country, mode: 'insensitive' } },
      ];
    }
    const txns = await prisma.transaction.findMany({
      where,
      include: {
        supplier: { select: { name: true, country: true } },
        customer: { select: { name: true, country: true } },
        _count: { select: { documents: true } },
      },
      orderBy: { date: 'desc' },
    });
    res.json(txns);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const txn = await prisma.transaction.findUnique({
      where: { id: Number(req.params.id) },
      include: { supplier: true, customer: true, documents: { orderBy: { generatedDate: 'desc' } } },
    });
    if (!txn) return res.status(404).json({ message: 'Transaction not found' });
    res.json(txn);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const b = req.body;
    const prefix = b.type === 'IMPORT' ? 'IMP' : 'EXP';
    const txn = await prisma.transaction.create({
      data: {
        reference: makeReference(prefix),
        type: b.type,
        status: b.status || 'PENDING',
        value: Number(b.value) || 0,
        hsCode: b.hsCode,
        countryOrigin: b.countryOrigin,
        countryDest: b.countryDest,
        incoterm: b.incoterm,
        dutyRate: b.dutyRate != null && b.dutyRate !== '' ? Number(b.dutyRate) : null,
        carrier: b.carrier,
        trackingNo: b.trackingNo,
        notes: b.notes,
        supplierId: b.supplierId ? Number(b.supplierId) : null,
        customerId: b.customerId ? Number(b.customerId) : null,
        userId: req.user.id,
      },
      include: { supplier: true, customer: true },
    });
    res.status(201).json(txn);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    const data = {
      status: b.status, value: b.value != null ? Number(b.value) : undefined,
      hsCode: b.hsCode, countryOrigin: b.countryOrigin, countryDest: b.countryDest,
      incoterm: b.incoterm, carrier: b.carrier, trackingNo: b.trackingNo, notes: b.notes,
      dutyRate: b.dutyRate != null && b.dutyRate !== '' ? Number(b.dutyRate) : undefined,
    };
    Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
    const txn = await prisma.transaction.update({ where: { id }, data, include: { supplier: true, customer: true } });
    res.json(txn);
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const txn = await prisma.transaction.update({
      where: { id: Number(req.params.id) },
      data: { status: req.body.status },
    });
    res.json(txn);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    await prisma.transaction.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Transaction deleted' });
  } catch (err) { next(err); }
};

// ---------- Documents ----------
exports.generateDocument = async (req, res, next) => {
  try {
    const txnId = Number(req.params.id);
    const { type } = req.body; // DocumentType
    const txn = await prisma.transaction.findUnique({
      where: { id: txnId },
      include: { supplier: true, customer: true },
    });
    if (!txn) return res.status(404).json({ message: 'Transaction not found' });

    const { fileName, filePath } = await generateTradeDocument(txn, type);
    const doc = await prisma.document.create({
      data: { transactionId: txnId, type, fileName, filePath },
    });
    res.status(201).json(doc);
  } catch (err) { next(err); }
};

exports.listDocuments = async (req, res, next) => {
  try {
    const docs = await prisma.document.findMany({
      include: { transaction: { select: { reference: true, type: true } } },
      orderBy: { generatedDate: 'desc' },
    });
    res.json(docs);
  } catch (err) { next(err); }
};

exports.downloadDocument = async (req, res, next) => {
  try {
    const doc = await prisma.document.findUnique({ where: { id: Number(req.params.docId) } });
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    res.download(path.resolve(doc.filePath), doc.fileName);
  } catch (err) { next(err); }
};

exports.deleteDocument = async (req, res, next) => {
  try {
    await prisma.document.delete({ where: { id: Number(req.params.docId) } });
    res.json({ message: 'Document deleted' });
  } catch (err) { next(err); }
};
