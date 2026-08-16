/* Seed script: populates the database with authentic Sri Lankan SME demo data. Safe to run repeatedly. */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Sri Lankan SME & Trade Operations database...');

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

  // ---- Categories (Sri Lankan Commodity Taxonomy) ----
  const catNames = [
    'Ceylon Tea & Beverages',
    'Ceylon Spices & Extracts',
    'Coconut & Coir Products',
    'Gems & Jewellery',
    'Sri Lankan Apparel & Textiles',
    'Natural Rubber & Polymers',
    'Processing Machinery & Tech',
    'Packaging & Raw Materials',
  ];
  const categories = {};
  for (const name of catNames) {
    categories[name] = await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }

  // ---- Products (Sri Lankan Commodities with realistic HS Codes & pricing) ----
  const productData = [
    ['SKU-LK-TEA01', 'Ceylon Black Tea FBOPF Special (1kg Master Pack)', 'Ceylon Tea & Beverages', 4200.0, 2600.0, 450, 80, 'High-grown Nuwara Eliya single origin black tea with golden tips. HS: 0902.40'],
    ['SKU-LK-TEA02', 'Ceylon Silver Tips White Tea (250g Luxury Tin)', 'Ceylon Tea & Beverages', 8500.0, 5200.0, 65, 20, 'Hand-plucked velvet bud white tea from Adam\'s Peak slopes. HS: 0902.10'],
    ['SKU-LK-SP01', 'Pure Ceylon Alba Cinnamon Quills (1kg Bundle)', 'Ceylon Spices & Extracts', 9800.0, 6400.0, 210, 50, 'Pencil-thin Alba grade sweet cinnamon from Southern Province. HS: 0906.11'],
    ['SKU-LK-SP02', 'Ceylon Green Cardamom Jumbo Bold (1kg Pack)', 'Ceylon Spices & Extracts', 14500.0, 10200.0, 85, 25, '8mm+ vibrant green aromatic whole pods from Matale. HS: 0908.31'],
    ['SKU-LK-SP03', 'Ceylon Black Pepper 550 G/L FAQ (1kg Pack)', 'Ceylon Spices & Extracts', 3100.0, 2050.0, 350, 60, 'High piperine organic black pepper berries from Kandy. HS: 0904.11'],
    ['SKU-LK-COC01', 'Organic Virgin Coconut Oil Cold-Pressed (1L Glass Jar)', 'Coconut & Coir Products', 2450.0, 1550.0, 520, 100, 'Export grade centrifuge extracted extra virgin coconut oil. HS: 1513.11'],
    ['SKU-LK-COC02', 'Compressed Coco Peat 5kg Hydroponic Block', 'Coconut & Coir Products', 1150.0, 680.0, 1200, 200, 'Low EC washed horticultural coir medium from Coconut Triangle. HS: 5305.00'],
    ['SKU-LK-GEM01', 'Certified Ceylon Blue Sapphire 3.2ct Oval Cut', 'Gems & Jewellery', 485000.0, 340000.0, 4, 2, 'Unheated royal blue natural sapphire with National Gem Authority certificate. HS: 7103.91'],
    ['SKU-LK-APP01', 'Organic Combed Cotton Polo Shirt (Export Batch)', 'Sri Lankan Apparel & Textiles', 3800.0, 2200.0, 650, 150, 'Ethically manufactured GOTS certified apparel for international retail. HS: 6105.10'],
    ['SKU-LK-RUB01', 'Ribbed Smoked Sheet RSS-1 Natural Rubber (1kg Sheet)', 'Natural Rubber & Polymers', 950.0, 680.0, 2800, 500, 'Premium quality cured crepe rubber from Kegalle plantations. HS: 4001.21'],
    ['SKU-LK-MCH01', 'Fluidized Bed Tea Dryer & Sifter Unit', 'Processing Machinery & Tech', 3850000.0, 2900000.0, 2, 1, 'Automated continuous industrial processing machinery imported via Colombo Port. HS: 8438.80'],
    ['SKU-LK-PKG01', 'Foil-Lined Multi-Ply Tea Master Sacks (Pack of 100)', 'Packaging & Raw Materials', 18500.0, 12000.0, 45, 15, 'Food-grade aroma barrier moisture resistant sacks for bulk trade. HS: 4819.30'],
  ];

  const products = [];
  for (const [sku, name, cat, unitPrice, costPrice, stockQty, minThreshold, desc] of productData) {
    const p = await prisma.product.upsert({
      where: { sku },
      update: { unitPrice, costPrice, stockQty, minThreshold, description: desc },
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
    console.log('Demo business data already present - skipping bulk seed.');
    return;
  }

  // ---- Inventory logs ----
  await prisma.inventoryLog.createMany({
    data: [
      { productId: products[0].id, type: 'STOCK_IN', quantity: 450, reason: 'Harvest receipt from Nuwara Eliya Estate', userId: staff.id },
      { productId: products[2].id, type: 'STOCK_IN', quantity: 210, reason: 'Matale spice harvest delivery', userId: staff.id },
      { productId: products[5].id, type: 'STOCK_IN', quantity: 520, reason: 'Kurunegala mill production run', userId: staff.id },
      { productId: products[0].id, type: 'STOCK_OUT', quantity: 50, reason: 'Export SO fulfillment to UK', userId: staff.id },
      { productId: products[2].id, type: 'STOCK_OUT', quantity: 20, reason: 'Export SO fulfillment to USA', userId: staff.id },
    ],
  });

  // ---- Suppliers (Sri Lankan & Cross-Border) ----
  const supplierData = [
    ['Nuwara Eliya High-Grown Estates PLC', 'Sri Lanka', 'Dhammika Bandara', 'supply@nuwaraeliyateas.lk', '+94 52 222 3411', 'Net 30', 'Radella Estate, Nuwara Eliya, Sri Lanka'],
    ['Matale Organic Spice Growers Co-op', 'Sri Lanka', 'Kavinda Senanayake', 'trade@matalespices.lk', '+94 66 224 8920', 'Net 14', 'Main Street, Matale, Central Province, Sri Lanka'],
    ['Kurunegala Coconut & Fiber Mills Ltd', 'Sri Lanka', 'Sunil Jayawardena', 'mills@kurunegalacoconut.lk', '+94 37 223 1500', 'Net 30', 'Industrial Estate, Kurunegala, Sri Lanka'],
    ['Ratnapura Royal Gem Mining & Lapidary', 'Sri Lanka', 'Mohamed Rizwan', 'exports@ratnapuragems.lk', '+94 45 222 6780', 'LC / Advance', 'Getahetta Road, Ratnapura, Sri Lanka'],
    ['Shanghai Processing Machinery Corp', 'China', 'Zhang Wei', 'sales@shanghaimach.cn', '+86 21 6890 1200', 'Letter of Credit', 'Pudong New Area, Shanghai, China'],
    ['Chennai Packaging & Poly-Films Ltd', 'India', 'Suresh Kumar', 'orders@chennaipack.in', '+91 44 2811 4455', 'Net 45', 'Ambattur Industrial Estate, Chennai, India'],
    ['Hamburg Extraction Systems GmbH', 'Germany', 'Dr. Klaus Weber', 'export@hamburg-agritech.de', '+49 40 3344 8900', 'Net 60', 'HafenCity, Hamburg, Germany'],
  ];
  const suppliers = [];
  for (const [name, country, contactName, email, phone, paymentTerms, address] of supplierData) {
    suppliers.push(await prisma.supplier.create({
      data: { name, country, contactName, email, phone, paymentTerms, address },
    }));
  }

  // ---- Customers (Global Importers & Local Wholesalers) ----
  const customerData = [
    ['Harrods Fine Teas & Commodities', 'United Kingdom', 'Lord Arthur Sterling', 'procurement@harrodsfinefoods.co.uk', '+44 20 7730 1234', 35000000, 4200000, '87-135 Brompton Rd, Knightsbridge, London, UK'],
    ['Trader Joe\'s Specialty Sourcing', 'United States', 'Rachel Miller', 'sourcing@traderjoes-specialty.com', '+1 626 599 3000', 50000000, 6800000, 'Monrovia, California, USA'],
    ['Al-Madina International Trading FZE', 'UAE', 'Tariq Mansoor', 'imports@almadinatrade.ae', '+971 4 295 8800', 40000000, 0, 'Jebel Ali Free Zone, Dubai, UAE'],
    ['Tokyo Organic Beverages & Spices KK', 'Japan', 'Kenji Sato', 'orders@tokyo-organic.jp', '+81 3 5500 7100', 45000000, 5200000, 'Chuo-ku, Ginza, Tokyo, Japan'],
    ['Keells & Supercentre Distribution', 'Sri Lanka', 'Priyantha Fernando', 'purchasing@keellssuper.lk', '+94 11 230 3500', 25000000, 1850000, '117 Sir Chittampalam A Gardiner Mawatha, Colombo 02, Sri Lanka'],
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
      reference: 'PO-2026-0001', supplierId: suppliers[0].id, status: 'APPROVED', totalAmount: 1300000, userId: manager.id,
      expectedDate: new Date(Date.now() + 7 * 86400000),
      items: { create: [
        { productId: products[0].id, quantity: 300, unitPrice: 2600.0 },
        { productId: products[1].id, quantity: 100, unitPrice: 5200.0 },
      ] },
    },
  });
  await prisma.purchaseOrder.create({
    data: {
      reference: 'PO-2026-0002', supplierId: suppliers[1].id, status: 'RECEIVED', totalAmount: 1280000, userId: manager.id,
      expectedDate: new Date(Date.now() - 3 * 86400000), deliveredDate: new Date(),
      items: { create: [
        { productId: products[2].id, quantity: 200, unitPrice: 6400.0 },
      ] },
    },
  });

  // ---- Sales orders + invoices ----
  const so1 = await prisma.salesOrder.create({
    data: {
      reference: 'SO-2026-0001', customerId: customers[0].id, status: 'CONFIRMED', totalAmount: 4200000, userId: manager.id,
      items: { create: [
        { productId: products[0].id, quantity: 800, unitPrice: 4200.0 },
        { productId: products[1].id, quantity: 100, unitPrice: 8400.0 },
      ] },
    },
  });
  await prisma.invoice.create({
    data: {
      reference: 'INV-2026-0001', customerId: customers[0].id, salesOrderId: so1.id,
      amount: 4200000, paidAmount: 2000000, status: 'PARTIAL', dueDate: new Date(Date.now() + 14 * 86400000),
    },
  });

  const so2 = await prisma.salesOrder.create({
    data: {
      reference: 'SO-2026-0002', customerId: customers[1].id, status: 'FULFILLED', totalAmount: 2940000, userId: manager.id,
      items: { create: [
        { productId: products[2].id, quantity: 300, unitPrice: 9800.0 },
      ] },
    },
  });
  await prisma.invoice.create({
    data: {
      reference: 'INV-2026-0002', customerId: customers[1].id, salesOrderId: so2.id,
      amount: 2940000, paidAmount: 2940000, status: 'PAID', dueDate: new Date(Date.now() + 30 * 86400000),
    },
  });

  // ---- Communication log ----
  await prisma.communicationLog.create({
    data: {
      customerId: customers[0].id, subject: 'Tea Board Lion Logo & COO Verification',
      note: 'Harrods UK requested Sri Lanka Tea Board Lion Logo certification and GSP Form A Certificate of Origin for batch LK-TEA-2026-B1.', userId: manager.id,
    },
  });
  await prisma.communicationLog.create({
    data: {
      customerId: customers[1].id, subject: 'Cinnamon Alba Grade Moisture Specs',
      note: 'Trader Joe\'s QA team verified organic certification and phytosanitary certificate for Alba Cinnamon quills shipment.', userId: manager.id,
    },
  });

  // ---- Transactions (Sri Lankan Import/Export via Ports & Air Cargo) ----
  await prisma.transaction.create({
    data: {
      reference: 'EXP-2026-0001', type: 'EXPORT', status: 'IN_TRANSIT', value: 12850000,
      hsCode: '0902.40.00', countryOrigin: 'Sri Lanka', countryDest: 'United Kingdom', incoterm: 'CIF London (via Colombo Port LKCMB)', dutyRate: 0.0,
      carrier: 'Maersk Line (Vessel: MSC Oscar Voy 26W)', trackingNo: 'MSCU9048123', customerId: customers[0].id, userId: manager.id,
      notes: 'Ceylon FBOPF Master Grade Black Tea batch. Port of Loading: Colombo Port (LKCMB). EDB Reg: EDB/EXP/2026/0442.',
    },
  });
  await prisma.transaction.create({
    data: {
      reference: 'EXP-2026-0002', type: 'EXPORT', status: 'AT_CUSTOMS', value: 8900000,
      hsCode: '0906.11.00', countryOrigin: 'Sri Lanka', countryDest: 'United States', incoterm: 'FOB Colombo Port (LKCMB)', dutyRate: 1.5,
      carrier: 'CMA CGM Lanka', trackingNo: 'CMAU8172901', customerId: customers[1].id, userId: manager.id,
      notes: 'Pure Ceylon Alba Cinnamon quills & Green Cardamom. CUSDEC Ref: SLC-EXP-2026-08819.',
    },
  });
  await prisma.transaction.create({
    data: {
      reference: 'EXP-2026-0003', type: 'EXPORT', status: 'DELIVERED', value: 15500000,
      hsCode: '7103.91.00', countryOrigin: 'Sri Lanka', countryDest: 'UAE', incoterm: 'CIP Dubai Airport (via BIA Katunayake LKCMB-AIR)', dutyRate: 0.0,
      carrier: 'Emirates SkyCargo', trackingNo: 'EK-176-908234', customerId: customers[2].id, userId: manager.id,
      notes: 'Certified Natural Ceylon Royal Blue Sapphires with NGJA valuation to Dubai Gold Souk.',
    },
  });
  await prisma.transaction.create({
    data: {
      reference: 'IMP-2026-0001', type: 'IMPORT', status: 'AT_CUSTOMS', value: 6200000,
      hsCode: '8438.80.00', countryOrigin: 'China', countryDest: 'Sri Lanka (Colombo Port LKCMB)', incoterm: 'CIF Colombo', dutyRate: 7.5,
      carrier: 'COSCO Shipping Lanka', trackingNo: 'COSU6281903', supplierId: suppliers[4].id, userId: manager.id,
      notes: 'Automated tea grading, fluid bed drying, and vacuum packaging processing equipment for processing plant expansion.',
    },
  });
  await prisma.transaction.create({
    data: {
      reference: 'IMP-2026-0002', type: 'IMPORT', status: 'DELIVERED', value: 2400000,
      hsCode: '4819.30.00', countryOrigin: 'India', countryDest: 'Sri Lanka (Colombo Port LKCMB)', incoterm: 'FOB Chennai', dutyRate: 10.0,
      carrier: 'Evergreen Marine', trackingNo: 'EGLV7710294', supplierId: suppliers[5].id, userId: manager.id,
      notes: 'Multi-ply food-grade moisture barrier foil sacks for export packaging.',
    },
  });

  console.log('Seed complete. Sri Lankan SME Logins: admin@bms.com / manager@bms.com / staff@bms.com (password: password123)');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
