# Business Management & Import-Export System (BMS)

A full-stack web application for Small and Medium-sized Enterprises (SMEs) engaged in
international trade. It unifies inventory, suppliers, customers, import/export
transactions, automated trade-document generation, and analytics in one system.

This implements the project described in *final Project Proposal.docx*.

---

## Tech stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18, Redux Toolkit, React Router, Axios, Recharts, Tailwind CSS, Vite |
| Backend  | Node.js, Express, JWT auth, PDFKit, express-validator |
| Database | PostgreSQL with Prisma ORM |
| Testing  | Jest, Supertest |
| DevOps   | Docker / docker-compose |

Three-tier architecture: presentation (React) → application logic (Express REST API)
→ data persistence (PostgreSQL/Prisma).

---

## Features

- **Auth & RBAC** — JWT login with three roles: Administrator, Manager, Staff.
- **Inventory** — product catalog, categories, SKUs, real-time stock, low-stock alerts,
  stock-in/out movements with full audit log.
- **Suppliers** — directory, purchase orders with approval workflow (receiving a PO
  auto-increments stock), performance metrics (on-time delivery, outstanding balance).
- **Customers** — profiles with credit limits, sales orders (fulfilment auto-deducts
  stock), invoicing with payment tracking, communication log.
- **Import/Export** — transactions with HS codes, Incoterms, duty rates, shipment status
  (Pending → In Transit → At Customs → Delivered), and **automated PDF generation** of
  Commercial Invoices, Packing Lists, Bills of Lading, Certificates of Origin, and
  Customs Declarations.
- **Dashboard & Reports** — KPI dashboard with charts; inventory valuation, trade-by-country,
  and customer-sales reports exportable to CSV.

---

## Quick start

### Option A — Docker (recommended, one command)

Requires Docker Desktop. From the `bms-app` folder:

```bash
docker compose up --build
```

This starts PostgreSQL, runs migrations, seeds demo data, and launches the API on
`http://localhost:4000`. Then start the frontend separately (see below), or open the API.

> The compose file runs the **backend + database**. Run the frontend with `npm run dev`
> in the `frontend` folder (it proxies to the backend automatically).

### Option B — Manual (run each part yourself)

**1. Start PostgreSQL** (via Docker, or a local install). With Docker:

```bash
docker compose up -d db
```

**2. Backend**

```bash
cd backend
cp .env.example .env          # adjust DATABASE_URL if your DB differs
npm install                   # also runs `prisma generate`
npx prisma migrate dev --name init   # creates the tables
npm run seed                  # loads demo data
npm run dev                   # API on http://localhost:4000
```

**3. Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev                   # app on http://localhost:5173
```

Open **http://localhost:5173** and log in.

---

## Demo accounts

| Role    | Email             | Password     |
|---------|-------------------|--------------|
| Admin   | admin@bms.com     | password123  |
| Manager | manager@bms.com   | password123  |
| Staff   | staff@bms.com     | password123  |

---

## Tests

```bash
cd backend
npm test
```

The included Jest/Supertest suite verifies app wiring, JWT auth gating, RBAC, request
validation, and utility functions (no database required).

---

## Project structure

```
bms-app/
├─ docker-compose.yml
├─ backend/
│  ├─ prisma/
│  │  ├─ schema.prisma        # 14 models: users, products, suppliers, customers,
│  │  │                       #   transactions, documents, orders, invoices, logs…
│  │  └─ seed.js              # demo data
│  ├─ src/
│  │  ├─ app.js / index.js    # Express app + server
│  │  ├─ middleware/          # auth (JWT), rbac, validation, error handler
│  │  ├─ controllers/         # auth, inventory, supplier, customer, transaction, report
│  │  ├─ routes/              # REST routes per module
│  │  └─ utils/               # jwt, pdf (PDFKit), reference codes
│  └─ tests/
└─ frontend/
   └─ src/
      ├─ app/store.js         # Redux Toolkit store
      ├─ features/            # authSlice, uiSlice
      ├─ api/client.js        # Axios instance w/ JWT interceptor
      ├─ components/          # Layout + shared UI kit
      └─ pages/               # Login, Dashboard, Inventory, Suppliers,
                              #   Customers, Transactions, Reports, Users
```

---

## API overview

All endpoints are under `/api`. Protected routes require `Authorization: Bearer <token>`.

| Area | Endpoints (sample) |
|------|--------------------|
| Auth | `POST /auth/login`, `GET /auth/me`, `GET/PUT/DELETE /auth/users` |
| Inventory | `GET/POST/PUT/DELETE /inventory/products`, `POST /inventory/products/:id/adjust`, `GET /inventory/categories`, `GET /inventory/logs` |
| Suppliers | `GET/POST/PUT/DELETE /suppliers`, `GET/POST /suppliers/orders`, `PUT /suppliers/orders/:id/status` |
| Customers | `GET/POST/PUT/DELETE /customers`, `POST /customers/:id/communications`, `GET/POST /customers/orders`, `GET/POST /customers/invoices`, `PUT /customers/invoices/:id/payment` |
| Transactions | `GET/POST/PUT/DELETE /transactions`, `PUT /transactions/:id/status`, `POST /transactions/:id/documents`, `GET /transactions/documents/:docId/download` |
| Reports | `GET /reports/dashboard`, `/trade-by-country`, `/monthly-trend`, `/inventory`, `/customer-sales` |

---

## Notes

- Out of scope (per proposal): native mobile app, direct customs-authority API
  integration, multi-currency ledger.
- Generated PDFs are written to `backend/uploads/` and served at `/uploads`.
- For a production deploy (Render/Railway), set `DATABASE_URL`, `JWT_SECRET`, and
  `CLIENT_ORIGIN` env vars, run `prisma migrate deploy`, and build the frontend with
  `npm run build`.
