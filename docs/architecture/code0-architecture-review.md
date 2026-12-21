# TiffinSync — Initial Repository Setup Review

**Review Stage:** Stage 1 — Initial Architecture and Repository Analysis  
**Review Tool:** Code0 VS Code Extension  
**Project:** TiffinSync — Mess Meal Attendance and Demand Management System  
**Technology Stack:** MongoDB, Express.js, React.js, Node.js  
**Review Type:** Repository analysis only  
**Scope:** Existing architecture, project structure, dependencies, missing functionality and development recommendations.

---

## 1. Purpose of the Review

The purpose of this initial review was to understand the existing TiffinSync repository before beginning major feature implementation.

Code0 was instructed to inspect the selected repository, understand its frontend and backend architecture, identify the responsibilities of important modules, examine component communication, and distinguish implemented functionality from planned functionality.

No files were supposed to be created, modified or deleted during this review.

The review also aimed to establish a practical development sequence suitable for the 72-hour Frigga Cloud Labs Software Developer Intern assessment.

## 2. Project Overview

TiffinSync is designed to solve the problem of food waste and inaccurate meal preparation in college mess facilities.

Students can join a mess and declare whether they intend to attend breakfast, lunch and dinner before the respective cutoff times.

Vendors can manage their mess, configure meal schedules and prices, view expected attendance and record actual consumption.

**Core business calculation:**

Expected Headcount = Active Subscriptions − Valid Skips

The application has two primary roles:

- Student: Manages mess membership and meal attendance.
- Vendor: Manages mess operations, meal schedules and consumption records.

## 3. Existing Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19 |
| Frontend build tool | Vite |
| Routing | React Router DOM |
| API client | Axios |
| Backend | Node.js |
| Backend framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| UI icons | Lucide React |
| Security middleware | Helmet, CORS |
| Logging | Morgan |

## 4. Initial Backend Architecture

The backend was located inside `backend/`, with its source code organized under `backend/src/`.

| Layer | Important files | Responsibility |
|---|---|---|
| Entry point | `server.js`, `app.js` | Server startup and Express configuration |
| Configuration | `config/env.js`, `config/db.js` | Environment validation and MongoDB connection |
| Routes | `routes/index.js`, `auth.routes.js`, `health.routes.js` | API route registration |
| Controllers | `auth.controller.js`, `health.controller.js` | Handling incoming requests |
| Middleware | `authenticate.js`, `authorizeRoles.js`, `errorHandler.js`, `notFound.js`, `asyncHandler.js` | Authentication, authorization and error handling |
| Models | `User.js`, `Mess.js`, `Subscription.js`, `MealSchedule.js`, `MealResponse.js`, `MealRecord.js` | Database schema definitions |
| Utilities | `constants.js`, `ApiError.js`, `time.js` | Shared constants, errors and timezone helpers |

### 4.1 Backend findings

The initial backend already contained a reasonably structured project foundation.

The Express application included:

- CORS configuration.
- Helmet security middleware.
- Morgan request logging.
- JSON request-body parsing.
- Centralized error handling.
- A health-check endpoint.

The MongoDB connection was configured through Mongoose.

The health endpoint could report server uptime, timestamp and database connection state.

### 4.2 Authentication status

Authentication was not implemented at this stage.

The following components were placeholders:

- `backend/src/controllers/auth.controller.js`
- `backend/src/middleware/authenticate.js`
- `backend/src/middleware/authorizeRoles.js`

Registration and login returned HTTP 501 responses indicating that the functionality was planned for a later stage.

JWT configuration was also not fully established.

## 5. Initial Database Architecture

One of the stronger parts of the initial repository was its database modelling.

The following Mongoose models were already present:

| Model | Responsibility |
|---|---|
| User | Stores student and vendor account information |
| Mess | Represents a mess owned by a vendor |
| Subscription | Connects students to messes |
| MealSchedule | Stores meal types, prices and cutoff times |
| MealResponse | Stores student attendance intentions |
| MealRecord | Stores vendor-confirmed consumption |

The models included relevant relationships, enums and database indexes.

Notable design decisions included:

- One mess per vendor in the MVP.
- One active subscription per student.
- Separate records for declared attendance and actual consumption.
- Unique constraints for meal responses and consumption records.
- Historical meal pricing through the MealRecord model.

These structures provided a foundation for implementing the core business workflows.

## 6. Initial Frontend Architecture

The frontend was located in `FrontEnd/` and implemented as a React single-page application.

| Layer | Important files | Responsibility |
|---|---|---|
| Entry | `main.jsx`, `App.jsx` | Application initialization and routing |
| Authentication | `context/AuthContext.jsx`, `hooks/useAuth.js` | Preview authentication state |
| API | `api/axiosInstance.js` | Axios configuration |
| Layouts | `AuthLayout.jsx`, `StudentLayout.jsx`, `VendorLayout.jsx` | Role-specific page layouts |
| Navigation | `Sidebar.jsx`, `Topbar.jsx`, `PageHeader.jsx` | Navigation and page structure |
| Route protection | `ProtectedRoute.jsx` | Frontend role-based route checks |
| Pages | Login, Register, Student Dashboard, Vendor Dashboard | User-facing screens |
| UI components | `components/ui/` | Reusable presentation components |
| Utilities | `constants.js`, `formatters.js` | Shared frontend helpers |

### 6.1 Frontend findings

The initial frontend already had:

- Login and registration page layouts.
- Student and vendor dashboards.
- Role-specific navigation.
- Reusable UI components.
- Protected frontend routes.
- An Axios instance configured with the backend base URL.

However, most of these features were presentation-level implementations.

The dashboards displayed hardcoded mock data, and authentication used an in-memory preview user.

The frontend did not perform real authentication or retrieve dashboard data from the backend.

## 7. Frontend–Backend Communication

The intended architecture was:

React Frontend → Axios → Express Routes → Controllers → Business Logic → Mongoose → MongoDB

However, Code0 found that the actual frontend-to-backend integration was not yet implemented.

The Axios instance existed, but the dashboard components did not use it to retrieve real application data.

Only the backend health endpoint performed a meaningful database-related operation.

Therefore, the initial frontend and backend were structurally prepared but not functionally integrated.

## 8. Missing Functionality Identified

The initial review identified the following major gaps:

| Area | Initial status |
|---|---|
| User registration | Not implemented |
| User login | Not implemented |
| JWT authentication | Not implemented |
| Backend role authorization | Not implemented |
| Mess creation | Not implemented |
| Invitation-code generation | Not implemented |
| Student subscriptions | Not implemented |
| Meal schedule APIs | Not implemented |
| Attendance APIs | Not implemented |
| Cutoff enforcement | Not implemented |
| Consumption recording | Not implemented |
| Expected headcount API | Not implemented |
| Real dashboard data | Mock data |
| Automated tests | Not configured |

## 9. Architecture Risks and Recommendations

Code0 recommended the following improvements:

1. Implement authentication before building protected business workflows.
2. Connect the frontend to the backend through the existing Axios instance.
3. Implement mess creation and student subscription workflows.
4. Add meal schedule and attendance APIs.
5. Enforce cutoff times on the backend using the existing Asia/Kolkata timezone helpers.
6. Implement vendor-confirmed consumption separately from student attendance intentions.
7. Replace dashboard mock data with real API responses.
8. Keep the existing folder structure rather than introducing unnecessary architectural complexity.

For the 72-hour assessment, Code0 recommended prioritizing complete, demonstrable workflows over adding unnecessary libraries or architectural layers.

## 10. Recommended Development Sequence

| Stage | Planned implementation |
|---|---|
| Stage A | Existing project foundation, database models and frontend shell |
| Stage B | Authentication and JWT |
| Stage C | Mess creation and student subscriptions |
| Stage D | Meal schedules and attendance responses |
| Stage E | Expected headcount and actual consumption |

## 11. Prioritized Next Five Tasks

1. Implement backend registration, login and JWT authentication.
2. Connect frontend authentication to the backend.
3. Implement vendor mess creation and invitation-code generation.
4. Implement student mess joining and subscription management.
5. Implement meal schedules, attendance responses and cutoff enforcement.

## 12. Final Assessment

The initial repository had a well-organized foundation, with a clear separation between frontend, backend, database models and shared utilities.

However, the majority of the business functionality was still planned rather than implemented.

The database schemas and frontend layouts provided a useful starting point, but the application was not yet an operational end-to-end MERN solution.

**Stage 1 conclusion:** The repository was structurally prepared for development, but authentication, business APIs, database operations and real frontend–backend integration were the primary development priorities.

---

