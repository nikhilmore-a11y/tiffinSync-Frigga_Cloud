# TiffinSync

TiffinSync is a meal planning application for college messes and tiffin services. Students declare participation before each meal cutoff, and vendors prepare against expected attendance.

## Problem

Students pay fixed monthly fees but skip meals without informing vendors. Vendors cannot predict attendance and prepare too much food.

## Status

Stages 1 and 2 implement the foundation, JWT authentication, and mess membership. Meal schedules, responses, attendance, and billing are planned.

## Implemented in Stages 1 and 2

- Express API foundation and health endpoint.
- Mongoose model scaffolds and indexes.
- Student and vendor protected dashboard shells.
- Registration, login, and current-user endpoints under `/api/v1/auth`.
- Password hashing, JWT authentication, request validation, and auth rate limiting.
- Legacy health check at `/api/health`.
- Vendor mess creation, editing, and invitation-code regeneration.
- Student mess joining and cancellation; vendor student roster and removal.

## Planned

- Meal setup and cutoff enforcement.
- Headcount and actual attendance recording.
- Monthly billing.

## Tech stack

- MongoDB
- Express.js
- React.js with Vite
- Node.js
- JavaScript and JSX

## Folder structure

```text
backend/
FrontEnd/
docs/
```

## Prerequisites

- Node.js 20.19+ or 22.12+ (required by the installed Vite version)
- MongoDB local or MongoDB Atlas

## Setup

```powershell
cd D:\tiffinSync\backend
npm install
Copy-Item .env.example .env
npm run dev
```

In another terminal:

```powershell
cd D:\tiffinSync\FrontEnd
npm install
Copy-Item .env.example .env
npm run dev
```

The backend requires `MONGODB_URI`, `CLIENT_ORIGIN`, and `JWT_SECRET`. Replace the JWT placeholder in `backend/.env` with a long random development secret. Do not commit `.env` files.

## Environment variables

Backend: `PORT`, `NODE_ENV`, `MONGODB_URI`, `CLIENT_ORIGIN`, `JWT_SECRET`, and optional `JWT_EXPIRES_IN` (defaults to `7d`).

Frontend: `VITE_API_BASE_URL` (defaults to `http://localhost:5000/api/v1`).

## Known limitations

- JWTs are stored in browser `localStorage` as an MVP trade-off; there are no refresh tokens.
- There is no email verification or password reset.
- The application supports one mess per vendor and Asia/Kolkata only.
- Meal scheduling, skips, attendance, and billing are not implemented yet.

## Screenshots

TODO: Add verified screenshots after the first UI review.

## Code0 usage

TODO: Record developer entries in `docs/development/CODE0_USAGE.md`.
