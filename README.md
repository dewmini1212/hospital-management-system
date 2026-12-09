# CarePulse – Hospital Management System

A full-stack hospital operations platform covering staff, patients, billing, and inventory, with role-based access control.

## Live Demo

**[View the live demo](https://YOUR-DEMO-LINK-HERE)**

> Demo login (replace with your seeded account):
> Email: `admin@example.com` | Password: `your-demo-password`

## Screenshots

<!-- Add screenshots to a /screenshots folder, then uncomment: -->
<!-- ![Dashboard](screenshots/dashboard.png) -->

## Features

- **Dashboard** – revenue summary, bed occupancy, staff on duty, low-stock alerts
- **Staff Directory** – CRUD for staff, departments, roles, shift schedules, contact info
- **Patients & Care** – registration, status tracking (Outpatient / Admitted / Discharged), room assignments, doctor appointments
- **Billing & Invoicing** – multi-line-item invoices, partial/full payment tracking, payment methods, basic insurance claims
- **Inventory & Supplies** – medicines, equipment, stock levels, reorder thresholds, suppliers, usage logs
- **Authentication & RBAC** – JWT login with roles: `ADMIN`, `DOCTOR`, `NURSE`, `RECEPTIONIST`, `BILLING_STAFF`

## Tech Stack

| Layer    | Technology                                        |
| -------- | ------------------------------------------------- |
| Frontend | React 18, React Router, Vite, Lucide Icons        |
| Backend  | Node.js, Express (REST API)                       |
| Database | SQL via Prisma ORM (SQLite for dev, PostgreSQL-compatible) |
| Auth     | JSON Web Tokens (JWT), bcrypt                     |

## Project Structure

```
hospital-management-system/
├── client/          # React + Vite frontend
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       └── pages/
└── server/          # Express API
    ├── prisma/      # schema.prisma + seed.js
    └── src/
        ├── config/
        ├── middleware/
        └── routes/  # staff, patients, appointments, billing, inventory, dashboard
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS)
- npm

### 1. Clone the repository

```bash
git clone https://github.com/dewmini1212/hospital-management-system.git
cd hospital-management-system
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file in `server/`:

```
PORT=5000
JWT_SECRET=replace-with-a-long-random-string
```

Set up and seed the database, then start the server:

```bash
npx prisma generate
npx prisma db push
node prisma/seed.js
npm run dev
```

The API runs at `http://localhost:5000`.

### 3. Set up the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

## API Overview

| Route              | Description                   |
| ------------------ | ----------------------------- |
| `/api/auth`        | Login and authentication      |
| `/api/staff`       | Staff management              |
| `/api/departments` | Departments                   |
| `/api/patients`    | Patient records               |
| `/api/appointments`| Appointment scheduling        |
| `/api/billing`     | Invoices and payments         |
| `/api/inventory`   | Inventory and stock           |
| `/api/dashboard`   | Dashboard metrics             |

## Author

**D.M. Amalka Dewmini**
- GitHub: [@dewmini1212](https://github.com/dewmini1212)
- LinkedIn: [Dewmini Dissanayake](https://www.linkedin.com/in/dewmini-dissanayake-340bb931b)
