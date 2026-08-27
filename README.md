# Employee Management System (EMS Pro)
<img width="1389" height="915" alt="image" src="https://github.com/user-attachments/assets/48724173-d1aa-4ab5-ac34-3954730f0d26" />


A full-stack-style employee management application — React 19 + Vite SPA on the frontend, Node.js + Express + MySQL on the backend. Manages departments, employees, and attendance with full CRUD, an admin portal, a SQL playground, and a PHP/MySQL reference code hub.

> Originally designed for a Bangladeshi business context (currency ৳, bilingual employee names). Seed data ships in Bengali with English transliterations.

---

## ✨ Features

- **Dashboard** — KPI cards, payroll totals, department distribution, today's attendance summary.
- **Departments** — CRUD with foreign-key-aware delete protection (RESTRICT enforced at the API).
- **Employees** — CRUD with salary (৳), designation, department assignment, joined employee + department view.
- **Attendance** — Daily check-in/check-out logs with `Present` / `Absent` / `Late` / `Half Day` statuses.
- **Reports** — Aggregated views across departments, employees, and attendance.
- **MySQL Studio** — In-browser SQL playground (client-side parser; read-only `POST /api/sql/execute` also available).
- **PHP Code Hub** — Reference PHP / MySQL snippets (database, includes, pages).
- **Admin Login** — Gate to the admin portal (cosmetic auth in this build; see Security).

---

## 🧱 Tech Stack

| Layer | Choice |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6 |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) |
| UI | `lucide-react` icons, `motion`, `recharts` |
| Backend | Node.js, Express 4, TypeScript (`tsx`) |
| Database | MySQL 8 / MariaDB (XAMPP-friendly), `mysql2/promise` |
| Dev proxy | Vite → `http://localhost:4000` for `/api` |

---

## 📁 Project Structure

```
employee-management-system/
├── db/
│   └── schema.sql                 # MySQL schema + views (single source of truth)
├── server/
│   ├── db.ts                      # mysql2 pool + query helpers
│   ├── seed.ts                    # runSeed(): drop → migrate → seed
│   ├── index.ts                   # Express app (port 4000)
│   └── routes/
│       ├── departments.ts         # CRUD + FK-RESTRICT enforcement
│       ├── employees.ts           # CRUD (reads from vw_employee_details)
│       ├── attendance.ts          # CRUD with employee+department JOINs
│       ├── sql.ts                 # POST /api/sql/execute (read-only)
│       └── admin.ts               # POST /api/admin/reset
├── src/
│   ├── api/client.ts              # fetch wrapper + ApiError
│   ├── hooks/useResources.ts      # useDepartments / useEmployees / useAttendance
│   ├── components/                # Navbar, Dashboard, Departments, Employees,
│   │                              # Attendance, Reports, MysqlStudio, PhpCodeHub,
│   │                              # AdminLogin, *Modal, ConfirmDeleteModal
│   ├── App.tsx                    # Top-level shell, CRUD handlers, view joins
│   ├── main.tsx
│   ├── index.css                  # Tailwind import
│   └── types.ts                   # Department / Employee / Attendance / joined types
├── data/phpCodeTemplates.ts       # Static PHP/MySQL snippets for the Code Hub tab
├── .env.example                   # MYSQL_HOST/PORT/USER/PASSWORD/DATABASE, PORT=4000
├── vite.config.ts                 # Vite + Tailwind + React + /api proxy
└── package.json
```

---

## 🚀 Run Locally

### Prerequisites

- **Node.js** 18+ (this project was developed against Node 22).
- **MySQL 8** / **MariaDB** (XAMPP works fine) on `localhost:3306`.

### 1. Install

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# edit .env if your MySQL credentials differ from root / no-password
```

`.env` keys:

```
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=ems_db
PORT=4000
```

### 3. Seed the database

```bash
npm run db:seed
```

This drops `ems_db` if it exists, recreates it from `db/schema.sql`, and inserts the Bengali sample seed (5 departments, 6 employees, 12 attendance rows).

### 4. Start the backend

```bash
npm run dev:server
# Express listening on http://localhost:4000
# MySQL connected on localhost:3306/ems_db
```

### 5. Start the frontend

In another terminal:

```bash
npm run dev
# Vite serves http://localhost:3000 with /api proxied to :4000
```

Open <http://localhost:3000>. Click **Log In** on the Admin Login screen (any password — auth is cosmetic in this build).

---

## 🛠 Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on `:3000` |
| `npm run dev:server` | `tsx watch` on the Express server (auto-reload) |
| `npm run server` | `tsx` on the Express server (no watch) |
| `npm run db:seed` | Drop, recreate, and seed `ems_db` |
| `npm run build` | Production Vite build → `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | `tsc --noEmit` type check |
| `npm run clean` | Remove `dist/` |

---

## 🔌 API Reference

Base URL in dev: `/api` (Vite proxy to `http://localhost:4000`).

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness check → `{ ok: true }` |
| `GET` | `/api/departments` | List departments |
| `POST` | `/api/departments` | Create department |
| `PUT` | `/api/departments/:id` | Update department |
| `DELETE` | `/api/departments/:id` | Delete department — `409` if employees are assigned |
| `GET` | `/api/employees` | List employees (joined with department) |
| `POST` | `/api/employees` | Create employee |
| `PUT` | `/api/employees/:id` | Update employee |
| `DELETE` | `/api/employees/:id` | Delete employee (cascades to attendance) |
| `GET` | `/api/attendance` | List attendance (joined with employee + department) |
| `POST` | `/api/attendance` | Create attendance record |
| `PUT` | `/api/attendance/:id` | Update attendance record |
| `DELETE` | `/api/attendance/:id` | Delete attendance record |
| `POST` | `/api/sql/execute` | Read-only SQL execution (`SELECT` / `SHOW` / `DESCRIBE` / `EXPLAIN` only) |
| `POST` | `/api/admin/reset` | Drop & re-seed `ems_db` |

### Sample requests

```bash
# List departments
curl http://localhost:4000/api/departments

# Try to delete a department that still has employees (expect 409)
curl -i -X DELETE http://localhost:4000/api/departments/2

# Run a read-only query
curl -X POST http://localhost:4000/api/sql/execute \
  -H 'Content-Type: application/json' \
  -d '{"sql":"SELECT COUNT(*) AS total FROM employees"}'
```

---

## 🗃 Database Schema

See [`db/schema.sql`](./db/schema.sql) for the full DDL. Tables:

- `departments` — `Department_ID`, `Department_Name`, `Manager_Name`
- `employees` — full employee profile, FK → `departments` (`ON DELETE CASCADE`)
- `attendance` — daily check-in / check-out, FK → `employees` (`ON DELETE CASCADE`)
- `admin_users` — reserved for future real auth

Convenience views:

- `vw_employee_details` — employees joined with their department
- `vw_department_summary` — per-department staff count, total payroll, average salary

> **Note** — the FK rule in `Departments.tsx` UI is shown as `ON DELETE RESTRICT`. The SQL schema uses `ON DELETE CASCADE` for ergonomics, and the API layer pre-checks employee assignments before issuing `DELETE`, returning `409` with a friendly message — so the user-facing behavior matches the UI label.

---

## 🔒 Security

- **Admin Login is cosmetic.** Credentials are checked client-side in `AdminLogin.tsx`; nothing is validated against the backend. Suitable for demos and local development. **Do not expose this to the internet as-is.**
- For real authentication, drop bcrypt + JWT into the API and add an auth middleware before `/api/admin/*` and the mutating routes.
- The `/api/sql/execute` endpoint is read-only by design (whitelists `SELECT`/`SHOW`/`DESCRIBE`/`EXPLAIN`), but it is currently unauthenticated.

---

## 📝 License

ISC (or whatever you choose — adjust as needed for your project).

---

## 👤 Author

**bikash-20** — <https://github.com/bikash-20>
