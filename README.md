# Leave Management System

A full-stack leave management platform with:

- Go backend API (Gin + GORM + PostgreSQL)
- React frontend (Vite + TypeScript + Tailwind)
- Role-based access for admin, manager, and employee users

## Project Structure

- `leave-management-backend/`: REST API, authentication, business logic, and database access
- `leave-management-frontend/`: Web application for all user roles
- `docs/`: Documentation assets and screenshots

## Tech Stack

### Backend

- Go 1.26+
- Gin (HTTP framework)
- GORM (ORM)
- PostgreSQL
- JWT authentication

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Axios
- React Router
- React Hook Form + Zod
- Recharts

## Core Features

- JWT-based authentication (`/auth/register`, `/auth/login`)
- Role-based UI and route protection
- Employee management (admin)
- Leave request creation and tracking
- Leave approval workflow (manager/admin)
- Company and employee dashboard metrics
- Seeded default admin account on first startup

## Roles and Access

- `employee`: personal dashboard and own leave requests
- `manager`: manager dashboard, pending request review, all leaves
- `admin`: full manager access + employee management + admin dashboard

## Prerequisites

Install and configure:

- Go (1.26 or newer)
- Node.js (18 or newer recommended)
- npm (or pnpm/yarn)
- PostgreSQL (local or remote)

## Environment Variables

 `.env` inside of `leave-management-backend/`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=<yourUsername>
DB_PASSWORD=<yourpassword>
DB_NAME=leave_management

```

Create `.env` inside `leave-management-frontend/` (optional):

```env
VITE_API_URL=http://localhost:8080
```

If `VITE_API_URL` is not set, the frontend defaults to `http://localhost:8080`.

## Backend Setup

From `leave-management-backend/`:

```terminal
go run api/main.go
```

The backend runs on:

- `http://localhost:8080` (default)
- API base: `/api/v1`

On startup, the backend:

- loads environment variables from `.env` (if present)
- connects to PostgreSQL
- runs auto-migrations for employee and leave tables
- seeds a default admin user if not already present

## Frontend Setup

From `leave-management-frontend/`:

```bash
npm install
npm run dev
```

The frontend runs on:

- `http://localhost:5173` (Vite default)


## Default Login (Seeded)

- Email: `admin@company.com`
- Password: `Password@123`

Change this immediately for non-local environments.

## API Overview

High-level groups:

- Auth: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`
- Employees (admin): CRUD on `/api/v1/employees`
- Leaves: create, my leaves, pending leaves, review actions
- Dashboards: `/api/v1/dashboard/company`, `/api/v1/dashboard/me`

Use header below for protected routes:

```http
Authorization: Bearer <token>
```

## Frontend Pages

Main routes include:

- `/login`
- `/dashboard` (employee)
- `/manager` (manager/admin)
- `/admin` (admin)
- `/my-leaves`
- `/pending-requests` (manager/admin)
- `/employees` (admin)
- `/all-leaves` (manager/admin)

## Development Tips

- Start backend first, then frontend.
- Confirm CORS origin matches frontend URL.
- Ensure PostgreSQL DB exists before backend startup.
- If auth fails, verify `JWT_SECRET` is set and consistent.

## Troubleshooting

- Database connection errors:
  - Verify DB host/port/user/password/name in backend `.env`.
  - Ensure PostgreSQL service is running.
- CORS errors in browser:
  - Set `CORS_ALLOW_ORIGIN` to frontend URL (for example, `http://localhost:5173`).
- 401/403 API responses:
  - Re-login to refresh token.
  - Confirm user role has permission for the endpoint/page.


