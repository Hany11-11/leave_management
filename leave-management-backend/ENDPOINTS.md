# Internal Leave Management API Documentation

Base URL: `/api/v1`

## Authentication

### Register

- `POST /auth/register`
- Body:

```json
{
  "name": "John Doe",
  "email": "john@company.com",
  "password": "Password@123"
}
```

### Login

- `POST /auth/login`
- Body:

```json
{
  "email": "admin@company.com",
  "password": "Password@123"
}
```

## Employee Management (Admin only)

### Create Employee

- `POST /employees`

### List Employees

- `GET /employees`

### Get Employee

- `GET /employees/:id`

### Update Employee

- `PUT /employees/:id`

### Delete Employee

- `DELETE /employees/:id`

## Leave Requests

### Create Leave Request (Employee/Manager/Admin)

- `POST /leaves`
- Body:

```json
{
  "type": "Annual",
  "start_date": "2026-03-20",
  "end_date": "2026-03-22",
  "reason": "Family function"
}
```

### List My Leave Requests

- `GET /leaves/me`

### List Pending Requests (Manager/Admin)

- `GET /leaves/pending`

### Approve/Reject Request (Manager/Admin)

- `PATCH /leaves/:id/review`
- Body:

```json
{
  "status": "approved",
  "comment": "Approved"
}
```

## Dashboard

### Company Dashboard (Manager/Admin)

- `GET /dashboard/company`
- Returns: total employees, pending leaves, approved this month, rejected this month.

### Employee Dashboard

- `GET /dashboard/me`
- Returns: remaining leave balance and recent leaves.

## Notes

- Use `Authorization: Bearer <token>` for all protected endpoints.
- Seeded users are created on startup.
- Default password for seeded users: `Password@123`.
