# IncidentFlow – Incident Management System

IncidentFlow is a MERN-based incident management application designed to help teams track, manage, monitor, and resolve service-related incidents.

## Features

- User registration and login with JWT authentication.
- Role-based access for Admin and Engineer.
- Dashboard with incident and service health summaries.
- Create, view, filter, and manage incidents.
- Incident assignment and status updates.
- Comments and incident activity history.
- Root Cause Analysis (RCA) support.
- SLA tracking for incident response and resolution.
- Service health monitoring.
- Analytics and CSV export.
- User management for Admin.
- Documentation and application settings.

## Technology Stack

**Frontend**
- React
- Vite
- React Router
- Axios
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Joi Validation
- bcryptjs

## Project Structure

```text
IncidentFlow/
├── client/          # React frontend
├── server/          # Express backend
├── SLA_INSTALLATION.txt
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB database
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd IncidentFlow
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Configure the following variables:

- `MONGO_URI`: Your MongoDB connection string.
- `JWT_SECRET`: A secure secret for JWT authentication.
- `PORT`: Backend port (default: 5000).
- `NODE_ENV`: Application environment.
- `MONITOR_DEFAULT_URL`: Optional default health-check URL.
- `MONITOR_INTERVAL_MS`: Monitoring interval in milliseconds.
- `MONITOR_TIMEOUT_MS`: Health-check timeout in milliseconds.

Start the backend:

```bash
npm run dev
```

### 3. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file using `.env.example` as a reference.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Base URL

The frontend uses `VITE_API_URL` to configure the backend API address.

Default local API URL:

`http://localhost:5000/api`

## Authentication and Authorization

IncidentFlow uses JWT-based authentication and role-based access control.

- **Admin:** Can manage users, assign incidents, and access administrative features.
- **Engineer:** Can work on assigned incidents, update statuses, and add comments.

## SLA Configuration

| Severity | Response Target | Resolution Target |
|---|---:|---:|
| Critical | 15 minutes | 4 hours |
| High | 30 minutes | 8 hours |
| Medium | 2 hours | 24 hours |
| Low | 4 hours | 72 hours |

SLA status is tracked as On Track, At Risk, Breached, or Met.

## Validation and Error Handling

- Request validation using Joi.
- Authentication and authorization middleware.
- API error-handling middleware.
- 404 handling for unknown routes.
- Input validation for incident and service operations.

## Testing

The main workflows manually checked during development include authentication, incident creation, comments, status updates, SLA tracking, incident assignment, service health display, and role-based access.

## Security Notes

- Environment variables are excluded from version control.
- Never commit database credentials, JWT secrets, or private API keys.
- Use `.env.example` as a configuration template.

## Future Improvements

- Automated backend and frontend test suites.
- Enhanced monitoring and notification integrations.
- Production deployment and performance improvements.

---

Developed as an incident management project using the MERN stack.