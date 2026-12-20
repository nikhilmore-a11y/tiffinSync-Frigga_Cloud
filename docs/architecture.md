# TiffinSync Architecture

## System overview

TiffinSync is a MERN application for students to declare meal participation and for vendors to plan meal preparation. Stage 1 contains project structure, the API foundation, model scaffolds, and preview dashboards.

## Request flow

React sends requests through the Axios instance to the Express `/api` routes. Controllers return responses or delegate errors. Services will contain business logic in later stages. Mongoose models persist records in MongoDB.

```mermaid
flowchart LR
  UI[React + Vite] --> AX[Axios instance]
  AX --> API[Express app]
  API --> CTRL[Controllers]
  CTRL --> SVC[Services]
  SVC --> ORM[Mongoose]
  ORM --> DB[(MongoDB)]
```

## Backend responsibilities

- `config`: environment validation and database connection.
- `models`: Mongoose schemas and indexes.
- `controllers`: thin HTTP response handling.
- `routes`: endpoint mappings.
- `middleware`: error handling and Stage 2 authentication contracts.
- `services` and `validators`: reserved for later stages.
- `utils`: constants, API errors, and timezone helpers.

## Frontend responsibilities

- `api`: shared Axios configuration.
- `components/ui`: reusable presentation components.
- `components/layout`: navigation and page shell components.
- `layouts`: role-specific application shells.
- `pages`: route-level screens.
- `context` and `hooks`: preview authentication state.
- `styles`: design tokens and global styles.
- `utils`: shared constants and formatters.

## Data models

| Model | Fields | Relationships | Indexes |
|---|---|---|---|
| User | name, email, passwordHash, role | Referenced by messes, subscriptions, records | unique email |
| Mess | vendor, name, inviteCode, timezone | one User vendor, many subscriptions | unique vendor and sparse unique inviteCode |
| Subscription | student, mess, status, joinedAt | belongs to User and Mess | partial unique active student |
| MealSchedule | mess, mealType, cutoffTime, price, isActive | belongs to Mess | unique mess + mealType |
| MealResponse | subscription, mess, student, mealDate, mealType, status | links subscription, mess, and student | unique subscription + mealDate + mealType |
| MealRecord | subscription, mess, student, mealDate, mealType, status, recordedBy, priceSnapshot | actual-served record | unique subscription + mealDate + mealType |

## Planned business rules

- One vendor owns one mess in the MVP.
- Each student has one active subscription in the MVP.
- Expected headcount is active subscriptions minus valid skips.
- Breakfast, lunch, and dinner have separate cutoffs.
- Cutoff enforcement will live in the backend.
- MealResponse represents declared attendance; MealRecord represents vendor-confirmed service.
- Billing will count only MealRecord entries marked served.

## Timezone decision

Meal dates are stored as `YYYY-MM-DD` strings in the Asia/Kolkata timezone. A string avoids converting a calendar date across UTC and local time boundaries. Times that represent a clock value use `HH:mm`.

## Roadmap

- Stage 1: foundation, model scaffolds, preview UI.
- Stage 2: authentication, mess creation, and invitation codes.
- Stage 3: meal setup, student responses, and backend cutoff enforcement.
- Stage 4: expected headcount and vendor attendance recording.
- Stage 5: monthly billing, tests, and final polish.
