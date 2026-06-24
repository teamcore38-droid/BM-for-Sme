const prisma = require('../config/prisma');

const num = (d) => Number(d || 0);

// ---------- Dashboard KPIs ----------
exports.dashboard = async (req, res, next) => {
  try {
    const [
      productCount, supplierCount, customerCount, txnCount,
      products, invoices, transactions, salesOrders,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.supplier.count(),
      prisma.customer.count(),
      prisma.transaction.count(),
      prisma.product.findMany(),
      prisma.invoice.findMany(),
      prisma.transaction.findMany(),
      prisma.salesOrder.findMany(),
    ]);

    const lowStock = products.filter((p) => p.stockQty <= p.minThreshold);
    const stockValue = products.reduce((s, p) => s + num(p.costPrice) * p.stockQty, 0);
    const revenue = salesOrders.reduce((s, o) => s + num(o.totalAmount), 0);
    const receivables = invoices
      .filter((i) => i.status !== 'PAID')
      .reduce((s, i) => s + (num(i.amount) - num(i.paidAmount)), 0);
    const pendingTxns = transactions.filter((t) => !['DELIVERED', 'CANCELLED'].includes(t.status)).length;

    // Import/export value split
    const importValue = transactions.filter((t) => t.type === 'IMPORT').reduce((s, t) => s + num(t.value), 0);
    const exportValue = transactions.filter((t) => t.type === 'EXPORT').reduce((s, t) => s + num(t.value), 0);

    res.json({
      counts: { products: productCount, suppliers: supplierCount, customers: customerCount, transactions: txnCount },
      kpis: {
        revenue,
        stockValue,
        receivables,
        pendingTransactions: pendingTxns,
        lowStockCount: lowStock.length,
        importValue,
        exportValue,
      },
      lowStock: lowStock.map((p) => ({ id: p.id, name: p.name, sku: p.sku, stockQty: p.stockQty, minThreshold: p.minThreshold })),
    });
  } catch (err) { next(err); }
};

// ---------- Trade volume by country ----------
exports.tradeByCountry = async (req, res, next) => {
  try {
    const txns = await prisma.transaction.findMany();
    const map = {};
    for (const t of txns) {
      const country = t.type === 'IMPORT' ? t.countryOrigin : t.countryDest;
      if (!country) continue;
      map[country] = map[country] || { country, import: 0, export: 0, count: 0 };
      if (t.type === 'IMPORT') map[country].import += num(t.value);
      else map[country].export += num(t.value);
      map[country].count += 1;
    }
    res.json(Object.values(map).sort((a, b) => (b.import + b.export) - (a.import + a.export)));
  } catch (err) { next(err); }
};

// ---------- Monthly transaction trend ----------
exports.monthlyTrend = async (req, res, next) => {
  try {
    const txns = await prisma.transaction.findMany();
    const sos = await prisma.salesOrder.findMany();
    const fmt = (d) => new Date(d).toLocaleString('en', { month: 'short', year: '2-digit' });
    const map = {};
    const ensure = (k) => (map[k] = map[k] || { month: k, import: 0, export: 0, sales: 0 });
    for (const t of txns) {
      const k = fmt(t.date);
      ensure(k);
      if (t.type === 'IMPORT') map[k].import += num(t.value);
      else map[k].export += num(t.value);
    }
    for (const o of sos) {
      const k = fmt(o.orderDate);
      ensure(k);
      map[k].sales += num(o.totalAmount);
    }
    res.json(Object.values(map));
  } catch (err) { next(err); }
};

// ---------- Inventory valuation report ----------
exports.inventoryReport = async (req, res, next) => {
  try {
    const products = await prisma.product.findMany({ include: { category: true }, orderBy: { name: 'asc' } });
    const rows = products.map((p) => ({
      sku: p.sku,
      name: p.name,
      category: p.category?.name || '-',
      stockQty: p.stockQty,
      costPrice: num(p.costPrice),
      unitPrice: num(p.unitPrice),
      stockValue: num(p.costPrice) * p.stockQty,
      status: p.stockQty <= p.minThreshold ? 'LOW' : 'OK',
    }));
    res.json({
      rows,
      totalStockValue: rows.reduce((s, r) => s + r.stockValue, 0),
      totalRetailValue: rows.reduce((s, r) => s + r.unitPrice * r.stockQty, 0),
    });
  } catch (err) { next(err); }
};

// ---------- Customer sales report ----------
exports.customerSalesReport = async (req, res, next) => {
  try {
    const customers = await prisma.customer.findMany({
      include: { salesOrders: true, invoices: true },
    });
    const rows = customers.map((c) => ({
      name: c.name,
      country: c.country,
      orders: c.salesOrders.length,
      totalSales: c.salesOrders.reduce((s, o) => s + num(o.totalAmount), 0),
      outstanding: c.invoices.filter((i) => i.status !== 'PAID').reduce((s, i) => s + (num(i.amount) - num(i.paidAmount)), 0),
    }));
    res.json(rows.sort((a, b) => b.totalSales - a.totalSales));
  } catch (err) { next(err); }
};
