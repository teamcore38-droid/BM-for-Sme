# Sri Lanka SME Business Management & Import-Export System (BM for SME)

A specialized full-stack enterprise web application tailored for **Sri Lankan Small and Medium-sized Enterprises (SMEs)**, Ceylon commodity exporters, and international trade operators. It unifies commodity inventory control, estate supplier operations, global customer relations, cross-border trade consignments via Colombo Port (LKCMB), automated Sri Lanka Customs ASYCUDA CUSDEC declarations, and executive trade analytics.

This implements and enhances the requirements defined in *final Project Proposal.docx*, *TECHNICAL_MANUAL.docx*, and *USER_GUIDE.docx*.

---

## Sri Lanka & Commodity Focus Highlights

- **Ceylon Commodity Catalog**: Pre-configured with official Sri Lanka Customs 8-digit HS codes and grading for Ceylon Black/White Tea (FBOPF, Silver Tips), Pure Ceylon Alba Cinnamon, Cardamom, Black Pepper, Virgin Coconut Oil, Coco Peat, Certified Ceylon Blue Sapphires, GOTS Ethical Apparel, and RSS-1 Crepe Rubber.
- **Dual-Currency Operations**: Formatted for Sri Lankan Rupees (`LKR / Rs.`) across inventory valuation, domestic orders, and billing, with live USD (`$`) indicators for cross-border transactions and customs valuations.
- **Sri Lanka Customs ASYCUDA CUSDEC**: Full compliance with Sri Lanka Customs Declaration (CUSDEC - Form A), computing statutory assessment taxes including Customs Import Duty (CID), Ports & Airports Development Levy (PAL 10%), CESS (2.5%), Social Security Contribution Levy (SSCL 2.5%), and VAT (18%).
- **Automated Trade PDFs**: 1-click compilation of certified Commercial Invoices with Sri Lankan TIN & EDB numbers, Packing Lists, Multimodal Bills of Lading (Colombo Port LKCMB / Hambantota LKHRI / BIA Air Cargo), Certificates of Origin (Department of Commerce / Ceylon Chamber format), and CUSDEC declarations.

---

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18, Redux Toolkit, React Router, Axios, Recharts, Tailwind CSS, Vite |
| Backend  | Node.js, Express, JWT Auth, PDFKit, express-validator |
| Database | PostgreSQL with Prisma ORM (14 Relational Models) |
| Testing  | Jest, Supertest |
| DevOps   | Docker / docker-compose |

Three-tier architecture: presentation (React) → application logic (Express REST API) → data persistence (PostgreSQL/Prisma).

---

## Core System Modules

1. **Authentication & RBAC**: JWT login with three access levels:
   - `Administrator` (Full organizational control, user administration)
   - `Manager` (Trade approvals, PO/SO processing, analytics, PDF generation)
   - `Staff` (Warehouse receiving, stock movements, audit logging)
2. **Commodity Inventory Control**: Real-time stock levels, SKU classifications, threshold alerts, and stock adjustments (`STOCK_IN`, `STOCK_OUT`, `ADJUSTMENT`) with full audit history.
3. **Supplier & Estate Management**: Directory of tea estates, spice growers, and overseas machinery suppliers. Purchase order workflow (`DRAFT` → `PENDING` → `APPROVED` → `RECEIVED` → `CANCELLED`) with automatic stock increment upon receipt and on-time delivery metrics.
4. **Customer Sales & Global Invoicing**: Global buyer accounts in the UK, USA, UAE, and Japan, with sales order fulfillment (`QUOTATION` → `CONFIRMED` → `FULFILLED`), automatic inventory deduction and stock validation, and invoice settlement tracking.
5. **Trade Desk & CUSDEC Documents**: Outbound exports and inbound cargo tracking with HS codes, Incoterms (FOB Colombo, CIF London, CIP Dubai), port terminals (LKCMB, LKHRI, BIA), carrier tracking, and automated PDF compilation.
6. **Analytics & CSV Reports**: Real-time KPI dashboard with Recharts trends (Ceylon Exports vs. Imports, Bilateral Trade by Country, Stock Valuation) and downloadable CSV reports for tax audits and financial management.

---

## Quick Start Guide

### Option A — Docker (Recommended)

Requires Docker Desktop. From the `bms-app` folder:

```bash
docker compose up --build
```

This starts PostgreSQL, runs Prisma migrations, seeds the Sri Lankan demo dataset, and launches the API on `http://localhost:4000`.

In a separate terminal, start the frontend:
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

### Option B — Manual Setup

**1. Start PostgreSQL Database**
```bash
docker compose up -d db
```

**2. Backend Server**
```bash
cd backend
cp .env.example .env          # Verify DATABASE_URL
npm install                   # Installs dependencies & runs prisma generate
npx prisma migrate dev --name init
npm run seed                  # Seeds Sri Lankan commodity & trade demo data
npm run dev                   # API starts on http://localhost:4000
```

**3. Frontend Client**
```bash
cd frontend
npm install
npm run dev                   # Frontend starts on http://localhost:5173
```

---

## Demo Role Accounts

| Role | Email | Password | Scope |
|------|-------|----------|-------|
| **Admin** | `admin@bms.com` | `password123` | Full access, user management, all modules |
| **Manager** | `manager@bms.com` | `password123` | Trade desk, PO/SO approvals, PDF compilation, analytics |
| **Staff** | `staff@bms.com` | `password123` | Inventory adjustments, warehouse stock logging |

*(One-click quick login buttons are also built directly into the login screen).*

---

## Test Suite Execution

```bash
cd backend
npm test
```

Verifies API health, JWT authentication gating, RBAC restrictions, request validation, and utility functions without requiring an external database.

---

## API Reference (Sample Endpoints)

| Module | Route | Methods | Description |
|--------|-------|---------|-------------|
| **Auth** | `/api/auth` | `POST /login`, `GET /me`, `GET /users`, `POST /register` | JWT auth & RBAC |
| **Inventory** | `/api/inventory` | `GET/POST /products`, `PUT /products/:id`, `POST /products/:id/adjust`, `GET /categories`, `GET /logs` | Commodity stock control |
| **Suppliers** | `/api/suppliers` | `GET/POST /`, `GET/POST /orders`, `PUT /orders/:id/status` | Estate & supplier operations |
| **Customers** | `/api/customers` | `GET/POST /`, `POST /:id/communications`, `GET/POST /orders`, `GET/POST /invoices`, `PUT /invoices/:id/payment` | Buyer sales & invoices |
| **Trade Desk** | `/api/transactions` | `GET/POST /`, `PUT /:id/status`, `POST /:id/documents`, `GET /documents/:docId/download` | Cross-border trade & CUSDEC |
| **Analytics** | `/api/reports` | `GET /dashboard`, `GET /trade-by-country`, `GET /monthly-trend`, `GET /inventory`, `GET /customer-sales` | Executive reporting |
