# TiffinSync

TiffinSync is a meal planning application for college messes and tiffin services. Students declare participation before each meal cutoff, and vendors prepare against expected attendance.

## Problem

Students pay fixed monthly fees but skip meals without informing vendors. Vendors cannot predict attendance and prepare too much food.

## Status

Stage 1 implements the foundation and visual preview only. Authentication, invitation codes, meal responses, attendance, and billing are planned.

## Implemented in Stage 1

- Express API foundation and health endpoint.
- Mongoose model scaffolds and indexes.
- Student and vendor preview dashboards.
- Development-only in-memory role preview.
- Stage 2 authentication route stubs.

## Planned

- JWT authentication and password handling.
- Mess creation and invitation codes.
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
frontend/
docs/
```

## Prerequisites

- Node.js 18 or newer
- MongoDB local or MongoDB Atlas

## Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

In another terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

## Environment variables

Backend: `PORT`, `NODE_ENV`, `MONGODB_URI`, `CLIENT_ORIGIN`. A `JWT_SECRET` placeholder is documented for Stage 2.

Frontend: `VITE_API_BASE_URL`.

## Screenshots

TODO: Add verified screenshots after the first UI review.

## Code0 usage

TODO: Record developer entries in `docs/CODE0_USAGE.md`.
