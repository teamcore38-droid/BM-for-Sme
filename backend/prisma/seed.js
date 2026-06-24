/* Seed script: populates the database with demo data. Safe to run repeatedly. */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // ---- Users (upserted, so always safe) ----
  const passwordHash = await bcrypt.hash('password123', 10);
  const [admin, manager, staff] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@bms.com' },
      update: {},
      create: { name: 'System Administrator', email: 'admin@bms.com', passwordHash, role: 'ADMIN' },
    }),
    prisma.user.upsert({
      where: { email: 'manager@bms.com' },
      update: {},
      create: { name: 'Operations Manager', email: 'manager@bms.com', passwordHash, role: 'MANAGER' },
    }),
    prisma.user.upsert({
      where: { email: 'staff@bms.com' },
      update: {},
      create: { name: 'Warehouse Staff', email: 'staff@bms.com', passwordHash, role: 'STAFF' },
    }),
  ]);

  // ---- Categories (upserted) ----
  const catNames = ['Electronics', 'Textiles', 'Machinery', 'Food & Beverage', 'Raw Materials'];
  const categories = {};
  for (const name of catNames) {
    categories[name] = await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }

  // ---- Products (upserted by SKU) ----
  const productData = [
    ['SKU-1001', 'LED Display Panel 32 inch', 'Electronics', 145.0, 95.0, 120, 25],
    ['SKU-1002', 'Cotton Fabric Roll', 'Textiles', 38.5, 22.0, 8, 20],
    ['SKU-1003', 'Industrial Water Pump', 'Machinery', 520.0, 360.0, 15, 5],
    ['SKU-1004', 'Organic Coffee Beans 1kg', 'Food & Beverage', 14.75, 8.5, 300, 50],
    ['SKU-1005', 'Aluminium Sheet 2mm', 'Raw Materials', 62.0, 41.0, 40, 30],
    ['SKU-1006', 'Wireless Router AX', 'Electronics', 88.0, 54.0, 5, 15],
    ['SKU-1007', 'Silk Scarf Premium', 'Textiles', 27.0, 13.0, 95, 20],
    ['SKU-1008', 'CNC Cutting Blade', 'Machinery', 210.0, 140.0, 22, 10],
  ];
  const products = [];
  for (const [sku, name, cat, unitPrice, costPrice, stockQty, minThreshold] of productData) {
    const p = await prisma.product.upsert({
      where: { sku },
      update: {},
      create: {
        sku, name, unitPrice, costPrice, stockQty, minThreshold,
        categoryId: categories[cat].id,
        description: name + ' - high quality ' + cat.toLowerCase() + ' item.',
      },
    });
    products.push(p);
  }

  // The bulk demo records below use fixed references, so only seed them once.
  if ((await prisma.supplier.count()) > 0) {
    console.log('Demo business data already present - skipping bulk seed.');
    return;
  }

  // ---- Inventory logs ----
  await prisma.inventoryLog.createMany({
    data: [
      { productId: products[0].id, type: 'STOCK_IN', quantity: 120, reason: 'Initial stock', userId: staff.id },
      { productId: products[3].id, type: 'STOCK_IN', quantity: 350, reason: 'Bulk import', userId: staff.id },
      { productId: products[3].id, type: 'STOCK_OUT', quantity: 50, reason: 'Sales order', userId: staff.id },
      { productId: products[1].id, type: 'STOCK_OUT', quantity: 12, reason: 'Sales order', userId: staff.id },
    ],
  });

  // ---- Suppliers ----
  const supplierData = [
    ['Shenzhen Tech Co.', 'China', 'Li Wei', 'sales@shenzhentech.cn', '+86 755 1234', 'Net 30'],
    ['Mumbai Textiles Ltd.', 'India', 'Ravi Patel', 'contact@mumbaitex.in', '+91 22 4455', 'Net 45'],
    ['Berlin Maschinen GmbH', 'Germany', 'Hans Mueller', 'info@berlinmasch.de', '+49 30 9988', 'Net 60'],
  ];
  const suppliers = [];
  for (const [name, country, contactName, email, phone, paymentTerms] of supplierData) {
    suppliers.push(await prisma.supplier.create({
      data: { name, country, contactName, email, phone, paymentTerms, address: country + ' HQ' },
    }));
  }

  // ---- Customers ----
  const customerData = [
    ['Acme Trading LLC', 'United States', 'John Carter', 'orders@acmetrading.com', '+1 212 5566', 50000, 12500],
    ['Nordic Imports AB', 'Sweden', 'Erik Larsson', 'erik@nordicimports.se', '+46 8 7788', 30000, 0],
    ['Dubai Distributors FZE', 'UAE', 'Amal Khan', 'amal@dubaidist.ae', '+971 4 3322', 80000, 24000],
  ];
  const customers = [];
  for (const [name, country, contactName, email, phone, creditLimit, balance] of customerData) {
    customers.push(await prisma.customer.create({
      data: { name, country, contactName, email, phone, creditLimit, balance, address: country + ' office' },
    }));
  }

  // ---- Purchase order ----
  await prisma.purchaseOrder.create({
    data: {
      reference: 'PO-2026-0001', supplierId: suppliers[0].id, status: 'APPROVED', totalAmount: 9500, userId: manager.id,
      items: { create: [
        { productId: products[0].id, quantity: 50, unitPrice: 95.0 },
        { productId: products[5].id, quantity: 80, unitPrice: 54.0 },
      ] },
    },
  });

  // ---- Sales order + invoice ----
  const so = await prisma.salesOrder.create({
    data: {
      reference: 'SO-2026-0001', customerId: customers[0].id, status: 'CONFIRMED', totalAmount: 4350, userId: manager.id,
      items: { create: [
        { productId: products[3].id, quantity: 200, unitPrice: 14.75 },
        { productId: products[6].id, quantity: 50, unitPrice: 27.0 },
      ] },
    },
  });
  await prisma.invoice.create({
    data: {
      reference: 'INV-2026-0001', customerId: customers[0].id, salesOrderId: so.id,
      amount: 4350, paidAmount: 2000, status: 'PARTIAL', dueDate: new Date(Date.now() + 14 * 86400000),
    },
  });

  // ---- Communication log ----
  await prisma.communicationLog.create({
    data: {
      customerId: customers[0].id, subject: 'Order follow-up',
      note: 'Customer confirmed delivery address and requested expedited shipping.', userId: manager.id,
    },
  });

  // ---- Transactions (import/export) ----
  await prisma.transaction.create({
    data: {
      reference: 'IMP-2026-0001', type: 'IMPORT', status: 'AT_CUSTOMS', value: 9500,
      hsCode: '8528.72', countryOrigin: 'China', incoterm: 'FOB', dutyRate: 5.0,
      carrier: 'Maersk', trackingNo: 'MAEU123456', supplierId: suppliers[0].id, userId: manager.id,
      notes: 'LED panels and routers shipment.',
    },
  });
  await prisma.transaction.create({
    data: {
      reference: 'EXP-2026-0001', type: 'EXPORT', status: 'IN_TRANSIT', value: 4350,
      hsCode: '0901.21', countryDest: 'United States', incoterm: 'CIF', dutyRate: 2.5,
      carrier: 'DHL', trackingNo: 'DHL987654', customerId: customers[0].id, userId: manager.id,
      notes: 'Coffee and silk scarves export.',
    },
  });

  console.log('Seed complete. Logins: admin@bms.com / manager@bms.com / staff@bms.com (password: password123)');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
