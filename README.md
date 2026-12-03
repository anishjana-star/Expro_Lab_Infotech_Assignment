<<<<<<< HEAD
# Service Request & Resolution Portal (MERN Stack)

A full-stack, production-ready **Service Request & Resolution Portal** built with **MongoDB, Express.js, React.js, and Node.js** for submitting, assigning, and tracking service or maintenance requests.

---

## Features Implemented

### Core Functionality
- **Request Submission**: Authenticated users can submit service requests with `title`, `description`, `category`, and `priority` (`Low`, `Medium`, `High`), generating a unique request code (`SR-XXXXXX`).
- **Request Management**: View detailed request metadata, edit request details, or delete requests with confirmation dialogs.
- **Admin Assignment**: Administrators can assign or reassign requests to active staff members stored in MongoDB, and manage the staff roster from the **Admin Assignment** workspace.
- **Status Workflow & Audit Trail**: Enforced workflow across `Pending` -> `Assigned` -> `In Progress` -> `Resolved`, including `resolutionNotes`, `assignedAt`/`resolvedAt` timestamps, and a chronological `statusHistory` timeline.
- **Search, Filter & Pagination**: Server-side search by title or request code, combined with filters for `status`, `category`, and `priority`, plus pagination.
- **Live Dashboard**: Uses a MongoDB aggregation pipeline (`$facet`) to display total requests, counts by status, priority/category breakdowns, and recent requests scoped to the logged-in user's role.

### Access Control & Security
- **JWT Authentication**: Passwords hashed with `bcryptjs`; stateless Bearer JWT authentication (`GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/register`).
- **Backend RBAC Enforcement**:
  - `protect` middleware verifies the JWT and ensures the user account is active in MongoDB.
  - `authorize('admin')` restricts staff management, request assignment, and status workflow transitions to administrators.
  - Standard `user` accounts can only view their own requests and dashboard metrics, and can only edit or delete their own requests while in `Pending` status.
- **Input Validation & Hardening**: `express-validator` request validation, Mongoose schema validation, centralized error handling, `helmet` security headers, configurable CORS, payload size limit, and rate limiting on `/api/auth`.

---

## Architecture & Approach

- **Separation of Concerns**:
  - `server/`: Layered Express architecture (`config`, `constants`, `models`, `validators`, `middleware`, `controllers`, `routes`, `seed`, `tests`) with a clean `createApp()` factory for testability and graceful shutdown in `server.js`.
  - `client/`: Modular React 18 + Vite + Tailwind CSS frontend (`context`, `services`, `components`, `pages`, `utils`) with route guards (`ProtectedRoute`), toast notifications, inline form validation, and Axios interceptors for token attachment and 401 handling.
- **Data Modeling**:
  - `User`: Stores credentials (hashed password excluded by default via `select: false`), `role` (`user` | `admin`), and `department`.
  - `Staff`: Dedicated roster of support staff members (`name`, `email`, `department`, `specialization`, `isActive`) referenced by `ServiceRequest.assignedTo`.
  - `ServiceRequest`: Stores request details, `createdBy` (`User` ref), `assignedTo` (`Staff` ref), workflow timestamps, `resolutionNotes`, and embedded `statusHistory` entries with compound indexes for fast filtering.

---

## Prerequisites

- **Node.js** v18+ (v20 LTS recommended) and **npm**
- **MongoDB** (local MongoDB Community Server, Docker via `docker-compose.yml`, or MongoDB Atlas)

---

## Setup & Running Locally

### 1. Clone the repository & install dependencies

```bash
git clone <your-repo-url>
cd Expro_Lab_Infotech_Assignment
npm run install:all
```

### 2. Configure Environment Variables

Create `server/.env` from `server/.env.example`:

```bash
# macOS / Linux / Git Bash
cp server/.env.example server/.env

# Windows PowerShell
Copy-Item server\.env.example server\.env
```

Optionally create `client/.env` from `client/.env.example` (defaults to `/api` via Vite dev proxy):

```bash
cp client/.env.example client/.env
```

#### Server Environment Variables (`server/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | `development` |
| `PORT` | Backend API port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/service_request_portal` |
| `JWT_SECRET` | Secret key for signing JWT tokens (required in production) | `replace_with_a_long_random_jwt_secret` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Comma-separated allowed CORS origins | `http://localhost:5173` |
| `AUTH_RATE_LIMIT_MAX` | Max `/api/auth` requests per 15-min window | `50` |

#### Client Environment Variables (`client/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for API calls | `/api` |

### 3. Start MongoDB (optional Docker helper)

If you do not have a local MongoDB service running, you can start one with Docker:

```bash
docker compose up -d
```

### 4. Seed Sample Data

Populate sample Admin, User, Staff roster, and sample Service Requests:

```bash
npm run seed
```

### 5. Run Development Servers

Start the backend API (`http://localhost:5000`) and React frontend (`http://localhost:5173`) in separate terminals:

```bash
# Terminal 1 - Backend
npm run dev:server

# Terminal 2 - Frontend
npm run dev:client
```

### 6. Production Build

Build the React client and serve it from the Express server in production mode:

```bash
npm run build:client
NODE_ENV=production npm start
```

---

## Sample Credentials (After Seeding)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@serviceportal.com` | `Password@123` |
| **User** | `user@serviceportal.com` | `Password@123` |
| **User** | `rohan@serviceportal.com` | `Password@123` |

*(The login page also includes quick-fill buttons for the demo Admin and User accounts.)*

---

## REST API Reference

### Health & Auth
- `GET /api/health` — API and MongoDB connection health check
- `POST /api/auth/register` — Register a standard user (`role` forced to `user`)
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current authenticated user profile

### Service Requests (Protected)
- `GET /api/requests/stats` — Aggregated counts by status, priority, category, and recent items
- `GET /api/requests` — Paginated list with `?search=&status=&category=&priority=&page=&limit=`
- `POST /api/requests` — Submit a new request
- `GET /api/requests/:id` — Get request details (owner or Admin)
- `PUT /api/requests/:id` — Update request (owner while `Pending`, or Admin)
- `DELETE /api/requests/:id` — Delete request (owner while `Pending`, or Admin)
- `PATCH /api/requests/:id/assign` — **Admin only**: Assign/reassign a staff member
- `PATCH /api/requests/:id/status` — **Admin only**: Transition workflow status and add resolution notes

### Staff Roster (Admin Only)
- `GET /api/staff` — List staff members (`?activeOnly=true` optional)
- `POST /api/staff` — Add a new staff member
- `PATCH /api/staff/:id` — Update staff details or active status

---

## Running Backend Tests

```bash
npm run test:server
```

---

## Known Limitations & Incomplete Functionality

- **Separate Staff Login Role**: Staff assignees are modeled in a dedicated `Staff` roster managed by Admins rather than separate login accounts, keeping authentication scoped cleanly to `Admin` and `User` roles as specified.
- **Email / Real-Time Notifications**: Status transitions and assignments are tracked in the in-app `statusHistory` timeline; external SMTP email alerts and WebSocket push notifications are not implemented.
- **File Attachments**: Service requests accept structured text fields (`title`, `description`, `category`, `priority`) without binary file/screenshot uploads.
- **Automated Test Scope**: Automated tests (`npm run test:server`) cover backend auth/RBAC middleware, workflow transition rules, and Mongoose schema validation; frontend verification is performed via `npm run build:client` and manual UI testing.
=======
# Service Request & Resolution Portal (MERN Stack)

A full-stack, production-ready **Service Request & Resolution Portal** built with **MongoDB, Express.js, React.js, and Node.js** for submitting, assigning, and tracking service or maintenance requests.

---

## Features Implemented

### Core Functionality
- **Request Submission**: Authenticated users can submit service requests with `title`, `description`, `category`, and `priority` (`Low`, `Medium`, `High`), generating a unique request code (`SR-XXXXXX`).
- **Request Management**: View detailed request metadata, edit request details, or delete requests with confirmation dialogs.
- **Admin Assignment**: Administrators can assign or reassign requests to active staff members stored in MongoDB, and manage the staff roster from the **Admin Assignment** workspace.
- **Status Workflow & Audit Trail**: Enforced workflow across `Pending` -> `Assigned` -> `In Progress` -> `Resolved`, including `resolutionNotes`, `assignedAt`/`resolvedAt` timestamps, and a chronological `statusHistory` timeline.
- **Search, Filter & Pagination**: Server-side search by title or request code, combined with filters for `status`, `category`, and `priority`, plus pagination.
- **Live Dashboard**: Uses a MongoDB aggregation pipeline (`$facet`) to display total requests, counts by status, priority/category breakdowns, and recent requests scoped to the logged-in user's role.

### Access Control & Security
- **JWT Authentication**: Passwords hashed with `bcryptjs`; stateless Bearer JWT authentication (`GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/register`).
- **Backend RBAC Enforcement**:
  - `protect` middleware verifies the JWT and ensures the user account is active in MongoDB.
  - `authorize('admin')` restricts staff management, request assignment, and status workflow transitions to administrators.
  - Standard `user` accounts can only view their own requests and dashboard metrics, and can only edit or delete their own requests while in `Pending` status.
- **Input Validation & Hardening**: `express-validator` request validation, Mongoose schema validation, centralized error handling, `helmet` security headers, configurable CORS, payload size limit, and rate limiting on `/api/auth`.

---

## Architecture & Approach

- **Separation of Concerns**:
  - `server/`: Layered Express architecture (`config`, `constants`, `models`, `validators`, `middleware`, `controllers`, `routes`, `seed`, `tests`) with a clean `createApp()` factory for testability and graceful shutdown in `server.js`.
  - `client/`: Modular React 18 + Vite + Tailwind CSS frontend (`context`, `services`, `components`, `pages`, `utils`) with route guards (`ProtectedRoute`), toast notifications, inline form validation, and Axios interceptors for token attachment and 401 handling.
- **Data Modeling**:
  - `User`: Stores credentials (hashed password excluded by default via `select: false`), `role` (`user` | `admin`), and `department`.
  - `Staff`: Dedicated roster of support staff members (`name`, `email`, `department`, `specialization`, `isActive`) referenced by `ServiceRequest.assignedTo`.
  - `ServiceRequest`: Stores request details, `createdBy` (`User` ref), `assignedTo` (`Staff` ref), workflow timestamps, `resolutionNotes`, and embedded `statusHistory` entries with compound indexes for fast filtering.

---

## Prerequisites

- **Node.js** v18+ (v20 LTS recommended) and **npm**
- **MongoDB** (local MongoDB Community Server, Docker via `docker-compose.yml`, or MongoDB Atlas)

---

## Setup & Running Locally

### 1. Clone the repository & install dependencies

```bash
git clone <your-repo-url>
cd Expro_Lab_Infotech_Assignment
npm run install:all
```

### 2. Configure Environment Variables

Create `server/.env` from `server/.env.example`:

```bash
# macOS / Linux / Git Bash
cp server/.env.example server/.env

# Windows PowerShell
Copy-Item server\.env.example server\.env
```

Optionally create `client/.env` from `client/.env.example` (defaults to `/api` via Vite dev proxy):

```bash
cp client/.env.example client/.env
```

#### Server Environment Variables (`server/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | `development` |
| `PORT` | Backend API port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/service_request_portal` |
| `JWT_SECRET` | Secret key for signing JWT tokens (required in production) | `replace_with_a_long_random_jwt_secret` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Comma-separated allowed CORS origins | `http://localhost:5173` |
| `AUTH_RATE_LIMIT_MAX` | Max `/api/auth` requests per 15-min window | `50` |

#### Client Environment Variables (`client/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for API calls | `/api` |

### 3. Start MongoDB (optional Docker helper)

If you do not have a local MongoDB service running, you can start one with Docker:

```bash
docker compose up -d
```

### 4. Seed Sample Data

Populate sample Admin, User, Staff roster, and sample Service Requests:

```bash
npm run seed
```

### 5. Run Development Servers

Start the backend API (`http://localhost:5000`) and React frontend (`http://localhost:5173`) in separate terminals:

```bash
# Terminal 1 - Backend
npm run dev:server

# Terminal 2 - Frontend
npm run dev:client
```

### 6. Production Build

Build the React client and serve it from the Express server in production mode:

```bash
npm run build:client
NODE_ENV=production npm start
```

---

## Sample Credentials (After Seeding)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@serviceportal.com` | `Password@123` |
| **User** | `user@serviceportal.com` | `Password@123` |
| **User** | `rohan@serviceportal.com` | `Password@123` |

*(The login page also includes quick-fill buttons for the demo Admin and User accounts.)*

---

## REST API Reference

### Health & Auth
- `GET /api/health` — API and MongoDB connection health check
- `POST /api/auth/register` — Register a standard user (`role` forced to `user`)
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current authenticated user profile

### Service Requests (Protected)
- `GET /api/requests/stats` — Aggregated counts by status, priority, category, and recent items
- `GET /api/requests` — Paginated list with `?search=&status=&category=&priority=&page=&limit=`
- `POST /api/requests` — Submit a new request
- `GET /api/requests/:id` — Get request details (owner or Admin)
- `PUT /api/requests/:id` — Update request (owner while `Pending`, or Admin)
- `DELETE /api/requests/:id` — Delete request (owner while `Pending`, or Admin)
- `PATCH /api/requests/:id/assign` — **Admin only**: Assign/reassign a staff member
- `PATCH /api/requests/:id/status` — **Admin only**: Transition workflow status and add resolution notes

### Staff Roster (Admin Only)
- `GET /api/staff` — List staff members (`?activeOnly=true` optional)
- `POST /api/staff` — Add a new staff member
- `PATCH /api/staff/:id` — Update staff details or active status

---

## Running Backend Tests

```bash
npm run test:server
```

---

## Known Limitations & Incomplete Functionality

- **Separate Staff Login Role**: Staff assignees are modeled in a dedicated `Staff` roster managed by Admins rather than separate login accounts, keeping authentication scoped cleanly to `Admin` and `User` roles as specified.
- **Email / Real-Time Notifications**: Status transitions and assignments are tracked in the in-app `statusHistory` timeline; external SMTP email alerts and WebSocket push notifications are not implemented.
- **File Attachments**: Service requests accept structured text fields (`title`, `description`, `category`, `priority`) without binary file/screenshot uploads.
- **Automated Test Scope**: Automated tests (`npm run test:server`) cover backend auth/RBAC middleware, workflow transition rules, and Mongoose schema validation; frontend verification is performed via `npm run build:client` and manual UI testing.
>>>>>>> 73d18e0c2c33b501a24c20b78a1e096013cf716b
