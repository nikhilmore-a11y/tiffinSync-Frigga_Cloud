# TiffinSync

TiffinSync is a meal planning application for college messes and tiffin services. Students declare participation before each meal cutoff, and vendors prepare against expected attendance.

## Problem

Students pay fixed monthly fees but skip meals without informing vendors. Vendors cannot predict attendance and prepare too much food.

## Status

TiffinSync supports student and vendor workflows for mess membership, meal scheduling, meal responses, attendance, consumption records, and monthly billing.

## Features

- Students can register, join a vendor mess, view meal schedules, declare or skip meals before the configured cutoff, and review meal history and monthly charges.
- Vendors can manage a mess and invitation code, set meal prices and cutoffs, view expected headcount and student declarations, record or correct attendance, and review consumption and billing.
- Billing uses the price saved with each consumption record and includes served meals only.
- Protected frontend routes and role-based API authorization distinguish student and vendor actions.

## Tech stack

- MongoDB
- Express.js 5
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

Use separate terminals for the backend and frontend. Start MongoDB locally first, or provide a MongoDB Atlas connection string.

```powershell
cd D:\tiffinSync\backend
npm install
Copy-Item .env.example .env
# Edit .env and replace JWT_SECRET with a long random value.
npm run dev
```

In another terminal:

```powershell
cd D:\tiffinSync\FrontEnd
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). The backend listens on port 5000 by default. Configuration is loaded from `backend/.env`, regardless of the directory used to launch the server. Do not commit `.env` files.

## Environment variables

Backend: `PORT`, `NODE_ENV`, `MONGODB_URI`, `CLIENT_ORIGIN`, `JWT_SECRET`, and optional `JWT_EXPIRES_IN` (defaults to `7d`).

Frontend: `VITE_API_BASE_URL` (defaults to `http://localhost:5000/api/v1`).

## Tests and build

```powershell
cd D:\tiffinSync\backend
npm test

cd D:\tiffinSync\FrontEnd
npm test
npm run build
```

Backend integration tests use an isolated in-memory MongoDB instance. See [API documentation](docs/api.md) for routes and [architecture notes](docs/architecture.md) for data and business rules.

## Known limitations

- JWTs are stored in browser `localStorage` as an MVP trade-off; there are no refresh tokens.
- There is no email verification or password reset.
- The application supports one mess per vendor and Asia/Kolkata only.
- The app does not currently provide payment processing or invoices; billing is a served-meal summary.
