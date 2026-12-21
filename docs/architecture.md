# TiffinSync Architecture

## Overview

TiffinSync is a JavaScript MERN application with a Vite/React single-page frontend, an Express API, and MongoDB through Mongoose. The frontend calls the versioned API at `/api/v1`; the backend also retains the legacy `/api/health` endpoint.

```text
Browser (React + React Router)
        | JSON over HTTP, Bearer JWT
        v
Express API (/api/v1)
  authentication -> role authorization -> request validation
        |
        v
MongoDB (Mongoose models and indexes)
```

The browser stores its JWT in `localStorage` and attaches it to API calls. The API authenticates requests, enforces student/vendor roles, validates inputs, and returns JSON. `backend/src/services/` owns business operations; route and controller modules provide the HTTP boundary.

## Main modules

- **Frontend:** `FrontEnd/src/App.jsx` defines routes; role-specific layouts and pages live under `src/layouts/` and `src/pages/`. API wrappers live under `src/services/`.
- **API:** `backend/src/app.js` configures Express middleware and mounts `backend/src/routes/index.js`. Routes use authentication, authorization, and Zod validation middleware.
- **Services:** `backend/src/services/` handles authentication, mess membership, scheduling, responses, consumption, and billing.
- **Persistence:** `backend/src/models/` contains the Mongoose models. MongoDB unique indexes protect schedule/response/consumption uniqueness.

## Domain and data

- **User:** normalized email, password hash, and `student` or `vendor` role.
- **Mess:** one vendor-owned mess with an invitation code and `Asia/Kolkata` timezone.
- **Subscription:** student membership with start/end dates and status. Date ranges determine historical eligibility; cancellation/removal takes effect the next business date.
- **MealSchedule:** one schedule per mess and meal type, including price, cutoff time, cutoff day offset, and active state.
- **MealResponse:** a student's `attending` or `skipped` declaration for a meal date.
- **MealRecord:** the vendor's `served` or `not_served` outcome, linked to the student, mess, subscription, and meal; `priceSnapshot` preserves the charge at record creation.

Meal types are `breakfast`, `lunch`, and `dinner`. Status values are persisted and returned in lowercase. Request validators accept uppercase and lowercase status values and normalize them.

## Key business rules

- Business dates use `YYYY-MM-DD` in `Asia/Kolkata`; date-range end values are exclusive for membership eligibility and inclusive for history filters.
- Student declarations are only editable before the configured schedule cutoff. The configured cutoff day offset is zero or one day before the meal date; at or after the cutoff the API returns a conflict.
- Vendor headcount is scoped to the vendor's own mess and separates expected declarations from recorded attendance.
- Consumption can only be recorded for an eligible student, an active configured meal, and a date that is not in the future. Duplicate records for one student, meal, and date are rejected.
- A consumption correction changes its outcome, not its original price snapshot.
- Billing aggregates only `served` records. A student's total and the vendor's total are based on the same recorded meal amounts.

## Configuration and runtime

Backend configuration is read from `backend/.env`, including when the process starts from a different working directory. Required settings are `MONGODB_URI`, `CLIENT_ORIGIN`, and `JWT_SECRET`; `PORT`, `NODE_ENV`, and `JWT_EXPIRES_IN` are optional. The frontend uses `VITE_API_BASE_URL`, defaulting to `http://localhost:5000/api/v1`.

Run the backend and frontend in separate terminals after MongoDB is available. The [README](../README.md) contains PowerShell setup and test commands.

## Security and current scope

- Passwords are hashed; API routes require a valid JWT and protected operations enforce role authorization.
- Registration/login are rate-limited; request bodies and query parameters are validated.
- JWTs are currently stored in browser `localStorage`; refresh tokens, email verification, and password reset are not implemented.
- The current deployment model assumes one mess per vendor, one active mess membership per student, and the `Asia/Kolkata` business timezone.
