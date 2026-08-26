/* Seed script: populates the database with authentic Sri Lankan Spices & Export Commodities demo data. Safe to run repeatedly. */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Sri Lankan Spices & Export Commodities database...');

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
      create: { name: 'Trade & Warehouse Staff', email: 'staff@bms.com', passwordHash, role: 'STAFF' },
    }),
  ]);

  // ---- Categories (Sri Lankan Spice Classifications) ----
  const catNames = [
    'Ceylon Cinnamon (True Cinnamon)',
    'Ceylon Cardamom',
    'Ceylon Black & White Pepper',
    'Ceylon Cloves, Nutmeg & Mace',
    'Ceylon Ginger & Turmeric',
    'Ceylon Spice Blends & Extracts',
  ];
  const categories = {};
  for (const name of catNames) {
    categories[name] = await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }

  // ---- Products (100% Sri Lankan Spices with realistic LKR pricing & HS Codes) ----
  const productData = [
    // Ceylon Cinnamon
    ['SKU-LK-CIN01', 'Pure Ceylon Alba Cinnamon Quills (1kg Export Bundle)', 'Ceylon Cinnamon (True Cinnamon)', 9800.0, 6400.0, 280, 50, 'Pencil-thin Alba grade sweet true cinnamon from Southern Province (Matara/Galle). HS: 0906.11'],
    ['SKU-LK-CIN02', 'Ceylon C5 Special Cinnamon Quills (1kg Export Pack)', 'Ceylon Cinnamon (True Cinnamon)', 7500.0, 4800.0, 420, 80, 'High-grade C5 Special cinnamon quills with golden hue and mild aromatic sweet flavor. HS: 0906.11'],
    ['SKU-LK-CIN03', 'Organic Pure Ceylon Cinnamon Powder (500g Pouch)', 'Ceylon Cinnamon (True Cinnamon)', 3200.0, 1900.0, 350, 60, 'Finely ground organic true cinnamon powder from certified Ceylon spice estates. HS: 0906.20'],
    ['SKU-LK-CIN04', 'Ceylon Cinnamon Bark Essential Oil (100ml Bottle)', 'Ceylon Cinnamon (True Cinnamon)', 18500.0, 12000.0, 45, 15, 'Pure steam-distilled cinnamon bark oil with 75%+ cinnamaldehyde content. HS: 3301.90'],

    // Ceylon Cardamom
    ['SKU-LK-CAR01', 'Ceylon Green Cardamom Jumbo Bold 8mm+ (1kg Pack)', 'Ceylon Cardamom', 14500.0, 10200.0, 160, 30, 'High-altitude fragrant jumbo green cardamom pods harvested from Matale hills. HS: 0908.31'],
    ['SKU-LK-CAR02', 'Ceylon Green Cardamom Ground Powder (250g Jar)', 'Ceylon Cardamom', 4200.0, 2700.0, 210, 40, 'Freshly milled whole green cardamom pods with intense sweet aroma. HS: 0908.32'],

    // Ceylon Pepper
    ['SKU-LK-PEP01', 'Ceylon Black Pepper 550 G/L FAQ (1kg Pack)', 'Ceylon Black & White Pepper', 3100.0, 2050.0, 650, 100, 'High piperine organic black pepper berries from Dumbara Valley, Kandy. HS: 0904.11'],
    ['SKU-LK-PEP02', 'Ceylon Cream White Pepper Corns (1kg Pack)', 'Ceylon Black & White Pepper', 4800.0, 3100.0, 190, 40, 'Decorticated premium white pepper corns with smooth pungent flavor. HS: 0904.11'],
    ['SKU-LK-PEP03', 'Ceylon Coarsely Cracked Black Pepper (500g Jar)', 'Ceylon Black & White Pepper', 1950.0, 1250.0, 310, 50, 'Coarsely ground black pepper corns for international retail and culinary trade. HS: 0904.12'],

    // Ceylon Cloves, Nutmeg & Mace
    ['SKU-LK-CLO01', 'Ceylon Hand-Picked Whole Cloves Hand-Sorted (1kg Pack)', 'Ceylon Cloves, Nutmeg & Mace', 5200.0, 3400.0, 380, 60, 'Sun-dried whole clove buds rich in eugenol essential oil from Kegalle estates. HS: 0907.10'],
    ['SKU-LK-NUT01', 'Ceylon Whole Nutmeg with Shell (1kg Pack)', 'Ceylon Cloves, Nutmeg & Mace', 4600.0, 2900.0, 250, 45, 'Aromatic whole nutmeg nuts in shell harvested from Central Province plantations. HS: 0908.11'],
    ['SKU-LK-MAC01', 'Ceylon Golden Mace Blades (250g Pack)', 'Ceylon Cloves, Nutmeg & Mace', 6800.0, 4300.0, 85, 20, 'Dried scarlet lacy aril mace blades with delicate bittersweet fragrance. HS: 0908.21'],

    // Ceylon Ginger & Turmeric
    ['SKU-LK-GIN01', 'Organic Ceylon Dried Ginger Slices (1kg Pack)', 'Ceylon Ginger & Turmeric', 2800.0, 1750.0, 290, 50, 'Pungent sun-dried ginger root slices from Kurunegala organic spice farms. HS: 0910.11'],
    ['SKU-LK-TUR01', 'Ceylon High-Curcumin Turmeric Powder (1kg Pack)', 'Ceylon Ginger & Turmeric', 2400.0, 1450.0, 480, 80, 'Deep orange-yellow 5.2%+ curcumin turmeric powder ground from local rhizomes. HS: 0910.30'],

    // Ceylon Spice Blends & Extracts
    ['SKU-LK-CUR01', 'Traditional Ceylon Roasted Gourmet Curry Powder (1kg Tub)', 'Ceylon Spice Blends & Extracts', 3400.0, 2100.0, 320, 50, 'Authentic Sri Lankan dark roasted spice blend with curry leaves and rampe. HS: 0910.91'],
    ['SKU-LK-CUR02', 'Raw Unroasted Ceylon White Curry Powder (1kg Tub)', 'Ceylon Spice Blends & Extracts', 3100.0, 1900.0, 270, 40, 'Mild aromatic unroasted spice blend for sea food and vegetable curries. HS: 0910.91'],
  ];

  const products = [];
  for (const [sku, name, cat, unitPrice, costPrice, stockQty, minThreshold, desc] of productData) {
    const p = await prisma.product.upsert({
      where: { sku },
      update: { name, unitPrice, costPrice, stockQty, minThreshold, description: desc },
      create: {
        sku, name, unitPrice, costPrice, stockQty, minThreshold,
        categoryId: categories[cat].id,
        description: desc,
      },
    });
    products.push(p);
  }

  // The bulk demo records below use fixed references, so only seed them once.
  if ((await prisma.supplier.count()) > 0) {
    console.log('Demo supplier business data already present - skipping bulk seed.');
    return;
  }

  // ---- Inventory logs ----
  await prisma.inventoryLog.createMany({
    data: [
      { productId: products[0].id, type: 'STOCK_IN', quantity: 280, reason: 'Alba Cinnamon harvest receipt from Matara Estate', userId: staff.id },
      { productId: products[4].id, type: 'STOCK_IN', quantity: 160, reason: 'Matale Cardamom co-op harvest delivery', userId: staff.id },
      { productId: products[6].id, type: 'STOCK_IN', quantity: 650, reason: 'Dumbara Black Pepper processing run', userId: staff.id },
      { productId: products[0].id, type: 'STOCK_OUT', quantity: 40, reason: 'Export SO fulfillment to UK buyer', userId: staff.id },
      { productId: products[6].id, type: 'STOCK_OUT', quantity: 100, reason: 'Export SO fulfillment to USA buyer', userId: staff.id },
    ],
  });

  // ---- Suppliers (Sri Lankan Spice Growers & Exporters) ----
  const supplierData = [
    ['Matara True Cinnamon Growers Co-op', 'Sri Lanka', 'Dhammika Bandara', 'supply@mataracinnamon.lk', '+94 41 222 3411', 'Net 30', 'Mirissa Road, Matara, Southern Province, Sri Lanka'],
    ['Matale Organic Spice Planters Association', 'Sri Lanka', 'Kavinda Senanayake', 'trade@matalespices.lk', '+94 66 224 8920', 'Net 14', 'Main Street, Matale, Central Province, Sri Lanka'],
    ['Dumbara Valley Pepper & Spices Ltd', 'Sri Lanka', 'Sunil Jayawardena', 'exports@dumbaraspices.lk', '+94 81 237 1500', 'Net 30', 'Teldeniya Road, Kandy, Sri Lanka'],
    ['Kegalle Clove & Nutmeg Processing Mills', 'Sri Lanka', 'Mohamed Rizwan', 'mills@kegallespices.lk', '+94 35 222 6780', 'LC / Advance', 'Station Road, Kegalle, Sabaragamuwa, Sri Lanka'],
    ['Gampaha Turmeric & Agricultural Oils Corp', 'Sri Lanka', 'Priyantha Wickramasinghe', 'info@gampahaagri.lk', '+94 33 223 4567', 'Net 30', 'Ja-Ela Road, Gampaha, Sri Lanka'],
  ];
  const suppliers = [];
  for (const [name, country, contactName, email, phone, paymentTerms, address] of supplierData) {
    suppliers.push(await prisma.supplier.create({
      data: { name, country, contactName, email, phone, paymentTerms, address },
    }));
  }

  // ---- Customers (Global Spice Importers & International Wholesalers) ----
  const customerData = [
    ['Harrods Fine Foods & Gourmet Spices', 'United Kingdom', 'Lord Arthur Sterling', 'procurement@harrodsfinefoods.co.uk', '+44 20 7730 1234', 35000000, 4200000, '87-135 Brompton Rd, Knightsbridge, London, UK'],
    ['Trader Joe\'s Organic Spice Sourcing', 'United States', 'Rachel Miller', 'sourcing@traderjoes-spices.com', '+1 626 599 3000', 50000000, 6800000, 'Monrovia, California, USA'],
    ['Al-Madina International Spice FZE', 'UAE', 'Tariq Mansoor', 'imports@almadinaspices.ae', '+971 4 295 8800', 40000000, 0, 'Jebel Ali Free Zone, Dubai, UAE'],
    ['Tokyo Organic Spices & Culinary KK', 'Japan', 'Kenji Sato', 'orders@tokyo-spices.jp', '+81 3 5500 7100', 45000000, 5200000, 'Chuo-ku, Ginza, Tokyo, Japan'],
    ['Keells Supermarkets Ceylon Spices Hub', 'Sri Lanka', 'Priyantha Fernando', 'purchasing@keellssuper.lk', '+94 11 230 3500', 25000000, 1850000, '117 Sir Chittampalam A Gardiner Mawatha, Colombo 02, Sri Lanka'],
  ];
  const customers = [];
  for (const [name, country, contactName, email, phone, creditLimit, balance, address] of customerData) {
    customers.push(await prisma.customer.create({
      data: { name, country, contactName, email, phone, creditLimit, balance, address },
    }));
  }

  // ---- Purchase orders ----
  await prisma.purchaseOrder.create({
    data: {
      reference: 'PO-2026-0001', supplierId: suppliers[0].id, status: 'APPROVED', totalAmount: 1920000, userId: manager.id,
      expectedDate: new Date(Date.now() + 7 * 86400000),
      items: { create: [
        { productId: products[0].id, quantity: 200, unitPrice: 6400.0 },
        { productId: products[1].id, quantity: 100, unitPrice: 4800.0 },
      ] },
    },
  });
  await prisma.purchaseOrder.create({
    data: {
      reference: 'PO-2026-0002', supplierId: suppliers[1].id, status: 'RECEIVED', totalAmount: 1020000, userId: manager.id,
      expectedDate: new Date(Date.now() - 3 * 86400000), deliveredDate: new Date(),
      items: { create: [
        { productId: products[4].id, quantity: 100, unitPrice: 10200.0 },
      ] },
    },
  });

  // ---- Sales orders + invoices ----
  const so1 = await prisma.salesOrder.create({
    data: {
      reference: 'SO-2026-0001', customerId: customers[0].id, status: 'CONFIRMED', totalAmount: 4820000, userId: manager.id,
      items: { create: [
        { productId: products[0].id, quantity: 300, unitPrice: 9800.0 },
        { productId: products[4].id, quantity: 100, unitPrice: 14500.0 },
      ] },
    },
  });
  await prisma.invoice.create({
    data: {
      reference: 'INV-2026-0001', customerId: customers[0].id, salesOrderId: so1.id,
      amount: 4820000, paidAmount: 2000000, status: 'PARTIAL', dueDate: new Date(Date.now() + 14 * 86400000),
    },
  });

  const so2 = await prisma.salesOrder.create({
    data: {
      reference: 'SO-2026-0002', customerId: customers[1].id, status: 'FULFILLED', totalAmount: 3100000, userId: manager.id,
      items: { create: [
        { productId: products[6].id, quantity: 1000, unitPrice: 3100.0 },
      ] },
    },
  });
  await prisma.invoice.create({
    data: {
      reference: 'INV-2026-0002', customerId: customers[1].id, salesOrderId: so2.id,
      amount: 3100000, paidAmount: 3100000, status: 'PAID', dueDate: new Date(Date.now() + 30 * 86400000),
    },
  });

  // ---- Communication log ----
  await prisma.communicationLog.create({
    data: {
      customerId: customers[0].id, subject: 'Ceylon Spice Board Lion Logo & Phytosanitary Certificate',
      note: 'Harrods UK requested Sri Lanka Spice Board Quality Certificate and GSP Form A Certificate of Origin for Alba Cinnamon shipment LK-SP-2026-B1.', userId: manager.id,
    },
  });
  await prisma.communicationLog.create({
    data: {
      customerId: customers[1].id, subject: 'Cinnamon Alba Grade Moisture Specs',
      note: 'Trader Joe\'s QA team verified organic certification and phytosanitary certificate for Alba Cinnamon quills shipment.', userId: manager.id,
    },
  });

  // ---- Transactions (Sri Lankan Spice Exports via Colombo Port LKCMB) ----
  await prisma.transaction.create({
    data: {
      reference: 'EXP-2026-0001', type: 'EXPORT', status: 'IN_TRANSIT', value: 14850000,
      hsCode: '0906.11.00', countryOrigin: 'Sri Lanka', countryDest: 'United Kingdom', incoterm: 'CIF London (via Colombo Port LKCMB)', dutyRate: 0.0,
      carrier: 'Maersk Line (Vessel: MSC Oscar Voy 26W)', trackingNo: 'MSCU9048123', customerId: customers[0].id, userId: manager.id,
      notes: 'Pure Ceylon Alba Cinnamon Quills & Green Cardamom shipment. Port of Loading: Colombo Port (LKCMB). EDB Reg: EDB/EXP/2026/SPICE-0442.',
    },
  });
  await prisma.transaction.create({
    data: {
      reference: 'EXP-2026-0002', type: 'EXPORT', status: 'AT_CUSTOMS', value: 9200000,
      hsCode: '0904.11.00', countryOrigin: 'Sri Lanka', countryDest: 'United States', incoterm: 'FOB Colombo Port (LKCMB)', dutyRate: 1.5,
      carrier: 'CMA CGM Lanka', trackingNo: 'CMAU8172901', customerId: customers[1].id, userId: manager.id,
      notes: 'Ceylon Black Pepper 550 G/L FAQ & Organic Powder. CUSDEC Ref: SLC-EXP-2026-SPICE-08819.',
    },
  });
  await prisma.transaction.create({
    data: {
      reference: 'EXP-2026-0003', type: 'EXPORT', status: 'DELIVERED', value: 11500000,
      hsCode: '0907.10.00', countryOrigin: 'Sri Lanka', countryDest: 'UAE', incoterm: 'CIP Dubai Airport (via BIA Katunayake LKCMB-AIR)', dutyRate: 0.0,
      carrier: 'Emirates SkyCargo', trackingNo: 'EK-176-908234', customerId: customers[2].id, userId: manager.id,
      notes: 'Ceylon Whole Hand-Picked Cloves & Golden Mace Blades export to Dubai Spice Souk.',
    },
  });

  console.log('Seed complete. Sri Lankan Spice SME Logins: admin@bms.com / manager@bms.com / staff@bms.com (password: password123)');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
