const prisma = require('../config/prisma');

// ---------- Categories ----------
exports.listCategories = async (req, res, next) => {
  try {
    const cats = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    res.json(cats);
  } catch (err) { next(err); }
};

exports.createCategory = async (req, res, next) => {
  try {
    const cat = await prisma.category.create({ data: { name: req.body.name } });
    res.status(201).json(cat);
  } catch (err) { next(err); }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    await prisma.category.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Category deleted' });
  } catch (err) { next(err); }
};

// ---------- Products ----------
exports.listProducts = async (req, res, next) => {
  try {
    const { search, categoryId, lowStock } = req.query;
    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (categoryId) where.categoryId = Number(categoryId);
    let products = await prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { id: 'asc' },
    });
    if (lowStock === 'true') {
      products = products.filter((p) => p.stockQty <= p.minThreshold);
    }
    res.json(products);
  } catch (err) { next(err); }
};

exports.getProduct = async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: Number(req.params.id) },
      include: { category: true, inventoryLogs: { orderBy: { createdAt: 'desc' }, take: 20 } },
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) { next(err); }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { sku, name, description, imageUrl, unitPrice, costPrice, stockQty, minThreshold, categoryId } = req.body;
    const product = await prisma.product.create({
      data: {
        sku, name, description, imageUrl,
        unitPrice: Number(unitPrice) || 0,
        costPrice: Number(costPrice) || 0,
        stockQty: Number(stockQty) || 0,
        minThreshold: Number(minThreshold) || 10,
        categoryId: categoryId ? Number(categoryId) : null,
      },
    });
    if (product.stockQty > 0) {
      await prisma.inventoryLog.create({
        data: { productId: product.id, type: 'STOCK_IN', quantity: product.stockQty, reason: 'Opening stock', userId: req.user.id },
      });
    }
    res.status(201).json(product);
  } catch (err) { next(err); }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { sku, name, description, imageUrl, unitPrice, costPrice, minThreshold, categoryId } = req.body;
    const data = { sku, name, description, imageUrl };
    if (unitPrice !== undefined) data.unitPrice = Number(unitPrice);
    if (costPrice !== undefined) data.costPrice = Number(costPrice);
    if (minThreshold !== undefined) data.minThreshold = Number(minThreshold);
    if (categoryId !== undefined) data.categoryId = categoryId ? Number(categoryId) : null;
    Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
    const product = await prisma.product.update({ where: { id }, data });
    res.json(product);
  } catch (err) { next(err); }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    await prisma.product.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Product deleted' });
  } catch (err) { next(err); }
};

// ---------- Stock movements ----------
exports.adjustStock = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { type, quantity, reason } = req.body; // type: STOCK_IN | STOCK_OUT | ADJUSTMENT
    const qty = Number(quantity);
    if (!qty || qty <= 0) return res.status(400).json({ message: 'Quantity must be a positive number' });
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    let newQty = product.stockQty;
    if (type === 'STOCK_IN') newQty += qty;
    else if (type === 'STOCK_OUT') {
      if (qty > product.stockQty) return res.status(400).json({ message: 'Insufficient stock' });
      newQty -= qty;
    } else if (type === 'ADJUSTMENT') newQty = qty;
    else return res.status(400).json({ message: 'Invalid movement type' });

    const [updated] = await prisma.$transaction([
      prisma.product.update({ where: { id }, data: { stockQty: newQty } }),
      prisma.inventoryLog.create({
        data: { productId: id, type, quantity: qty, reason, userId: req.user.id },
      }),
    ]);
    res.json(updated);
  } catch (err) { next(err); }
};

exports.listLogs = async (req, res, next) => {
  try {
    const logs = await prisma.inventoryLog.findMany({
      include: { product: { select: { name: true, sku: true } }, user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(logs);
  } catch (err) { next(err); }
};
