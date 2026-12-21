# TiffinSync API

## Conventions

- Base URL: `http://localhost:5000/api/v1`
- Protected routes require `Authorization: Bearer <JWT>`.
- Requests and responses use JSON. Successful responses generally use `{ "success": true, "data": ... }`; errors use `{ "success": false, "message": "...", "details": [...] }` when validation details are available.
- Dates use `YYYY-MM-DD`; months use `YYYY-MM`. Business dates are interpreted in `Asia/Kolkata`.
- Roles are `student` and `vendor`. Meal types are `breakfast`, `lunch`, `dinner`.
- Response statuses are `attending` or `skipped`; consumption statuses are `served` or `not_served`. Status requests may use uppercase or lowercase; the API stores and returns lowercase values.

## Health

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | None | API and database health |
| GET | `/api/health` | None | Legacy health route |

## Authentication

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | None | Create a student or vendor account; returns 201 and a token |
| POST | `/auth/login` | None | Authenticate and return a token |
| GET | `/auth/me` | Bearer JWT | Return the current user |

Registration body:

```json
{
  "name": "A Student",
  "email": "student@example.test",
  "password": "at-least-8-characters",
  "role": "student"
}
```

Login body: `{ "email": "student@example.test", "password": "at-least-8-characters" }`.

## Mess and subscriptions

| Method | Path | Role | Description |
|---|---|---|---|
| POST | `/messes` | Vendor | Create the vendor's mess; body `{ "name": "North Mess" }` |
| GET | `/messes/mine` | Vendor | Get the vendor's mess and invitation code |
| PATCH | `/messes/mine` | Vendor | Update mess name and/or supported timezone |
| POST | `/messes/mine/invite-code/regenerate` | Vendor | Regenerate the invitation code |
| POST | `/subscriptions/join` | Student | Join by body `{ "inviteCode": "..." }` |
| GET | `/subscriptions/mine` | Student | Get the student's current subscription |
| DELETE | `/subscriptions/mine` | Student | Cancel membership effective the next business date |
| GET | `/vendor/students` | Vendor | List currently eligible mess students |
| DELETE | `/vendor/students/:subscriptionId` | Vendor | Remove a student effective the next business date |

## Meal schedules and student responses

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/meals/schedule` | Student or vendor | List schedules for the user's mess |
| PUT | `/meals/schedule/:mealType` | Vendor | Create/update a schedule |
| GET | `/meals/upcoming?days=7` | Student | Get today's and upcoming meals; `days` is 1–7 |
| PUT | `/meals/responses/:date/:mealType` | Student | Set a declaration before cutoff |
| GET | `/meals/responses/history?from=YYYY-MM-DD&to=YYYY-MM-DD` | Student | Get declaration and vendor-record history |
| GET | `/vendor/headcount?date=YYYY-MM-DD` | Vendor | Get declared and actual headcount for a date |
| GET | `/vendor/meals/:date/:mealType/students` | Vendor | List students and response/attendance state for a meal |

Schedule body:

```json
{
  "cutoffTime": "21:00",
  "cutoffDaysBefore": 0,
  "price": 75,
  "isActive": true
}
```

Response body: `{ "status": "skipped" }` or `{ "status": "attending" }`. A response submitted at or after cutoff returns HTTP 409.

## Consumption

Vendor-only endpoints:

| Method | Path | Description |
|---|---|---|
| GET | `/consumption?from=YYYY-MM-DD&to=YYYY-MM-DD[&mealType=breakfast][&studentId=<id>]` | List records in the inclusive date range |
| POST | `/consumption` | Record one outcome; returns 201 |
| POST | `/consumption/bulk` | Record up to 100 outcomes and return per-item results |
| PATCH | `/consumption/:id` | Correct a record's outcome without changing its price snapshot |

Single-record request:

```json
{
  "mealDate": "2026-12-21",
  "mealType": "breakfast",
  "studentId": "0123456789abcdef01234567",
  "status": "served"
}
```

Bulk request uses `{ "records": [ ...single-record requests... ] }`. Individual failures are represented in the bulk result with `success: false`, a status, and a message; duplicate student/meal/date records are conflicts.

## Billing

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/billing/me?month=YYYY-MM` | Student | Current student's served-only monthly summary and items |
| GET | `/billing/vendor?month=YYYY-MM` | Vendor | Mess-wide served-only summary, student totals, and items |

`month` is optional and defaults to the current month in `Asia/Kolkata`. Amounts are in INR; only records whose status is `served` are included.

## Common errors

- `400 Bad Request`: invalid JSON, identifier, date, query, or request body.
- `401 Unauthorized`: missing, invalid, or expired token, or invalid credentials.
- `403 Forbidden`: role mismatch or student not eligible for the requested mess/date.
- `404 Not Found`: requested mess or record does not exist.
- `409 Conflict`: duplicate record, duplicate email/invitation code condition, or meal cutoff has passed.
- `429 Too Many Requests`: authentication rate limit exceeded.
- `500 Internal Server Error`: unexpected server failure; the response does not expose a stack trace.
