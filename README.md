<p align="left">
  <img src="frontend/src/assets/lenvora-logo.svg" alt="Lenvora Workforce Management" height="40" />
</p>

# Lenvora — Workforce Management System

A full-stack workforce management system for organizing employees, departments, attendance, leave requests, real-time notifications, and audit logs in one workspace.

---

## Screenshots

> Add your screenshots to `docs/screenshots/` and update the image paths below.

| Landing Page | Dashboard |
| --- | --- |
| ![Landing Page](docs/screenshots/landing-page.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Employees & Departments | Attendance & Leave |
| --- | --- |
| ![Employees](docs/screenshots/employees.png) | ![Leave Management](docs/screenshots/leave.png) |

---

## Features

- **Interactive Landing Page (`/`)** — Product overview, interactive workspace preview across all 7 modules and 4 roles (`Admin`, `HR`, `Manager`, `Employee`), and direct sign-in routing.
- **Role-Based Access Control** — Tailored views and permissions for `ADMIN`, `HR`, `MANAGER`, and `EMPLOYEE` users backed by JWT authentication.
- **Employee & Department Management** — Structured employee directory, department assignments, leads, and headcount ratios.
- **Attendance Tracking** — Daily attendance status visibility (`Present`, `Remote`, `On Leave`, `Absent`) and check-in records.
- **Leave Workflow** — Submit, review, approve, or decline leave requests with real-time status updates.
- **Real-Time Notifications** — Instant workspace alerts powered by Socket.IO.
- **Audit Logs** — Chronological trail of workforce actions and record updates.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router 7, Axios, Socket.IO Client, Lucide React |
| **Backend** | Node.js, Express 5, MySQL (`mysql2`), JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `zod`, Socket.IO |
| **Deployment** | Firebase Hosting (Frontend), Google Cloud Run + Cloud SQL (Backend) |

---

## Project Structure

```text
ems_new/
├── frontend/                  # React + Vite SPA
│   ├── public/favicon.svg     # Sync Bars favicon
│   ├── src/
│   │   ├── assets/            # Lenvora Sync Bars logo
│   │   ├── components/        # Layout, ProtectedRoute, UI components
│   │   ├── context/           # AuthContext
│   │   ├── pages/             # Landing, Login, Dashboard, Employees, Departments, Attendance, Leave, Notifications, Audit Logs
│   │   └── services/          # Axios API client & Socket.IO client
│   ├── firebase.json          # Firebase Hosting config
│   └── package.json
├── backend/                   # Express + Socket.IO REST API
│   ├── config/db.js           # MySQL connection pool (local & Cloud SQL socket)
│   ├── middleware/            # Auth, role, validation & error middleware
│   ├── routes/                # Feature route modules
│   ├── schemas/               # Zod request validation schemas
│   ├── Dockerfile             # Cloud Run container build
│   ├── server.js              # Entry point
│   └── package.json
└── .gitignore
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- **MySQL** 8+

### 1. Backend Setup

```powershell
cd backend
npm install
```

Create a `.env` file in `backend/`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=lenvora_db
JWT_SECRET=your_jwt_secret
```

*(For Google Cloud Run with Cloud SQL, set `INSTANCE_UNIX_SOCKET` instead of `DB_HOST`/`DB_PORT`.)*

Start the backend server:

```powershell
npm run dev
```

The API and Socket.IO server will run on `http://localhost:3000`.

### 2. Frontend Setup

```powershell
cd frontend
npm install
```

Optional `.env` in `frontend/` (defaults to `http://localhost:3000/api`):

```env
VITE_API_URL=http://localhost:3000/api
```

Start the Vite dev server:

```powershell
npm run dev
```

---

## Available Scripts

### Frontend (`frontend/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run lint` | Run `oxlint` across frontend source |
| `npm run preview` | Preview production build locally |

### Backend (`backend/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express server with `nodemon` |
| `npm start` | Start Express server with `node server.js` |

---

## API Endpoints

| Prefix / Route | Purpose |
| --- | --- |
| `GET /api/health` | Backend and MySQL health check |
| `POST /api/auth/login` | User sign-in (returns JWT) |
| `POST /api/auth/register` | User registration |
| `/api/employee` | Employee CRUD & directory |
| `/api/department` | Department management |
| `/api/attendance` | Attendance records & status |
| `/api/leave` | Leave requests & approvals |
| `/api/dashboard` | Role-aware summary metrics |
| `/api/notifications` | Real-time & stored notifications |
| `/api/audit` | Chronological audit logs |
| `/api/users` | Authenticated user listing |

---

## License

ISC — Prathamesh Chaudhari
