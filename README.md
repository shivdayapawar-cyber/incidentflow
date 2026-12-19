# IncidentFlow – Incident Management System

IncidentFlow is a web-based incident management system designed to help teams report, track, assign, and resolve technical incidents while monitoring service health and tracking SLA performance.

## Features

- User authentication with JWT
- Role-based access for Admin and Engineer
- Dashboard with incident and service overview
- Create, view, filter, and manage incidents
- Incident assignment and status updates
- Comments and incident activity history
- Root Cause Analysis (RCA)
- Automated service health monitoring
- Automatic critical incident creation when a monitored service goes down
- SLA tracking for incident response and resolution
- Analytics and CSV export
- Dark mode and responsive interface

## Tech Stack

**Frontend:** React, Vite, React Router, Axios, Recharts, Lucide React

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**Authentication & Validation:** JWT, bcryptjs, Joi

## Project Structure

```text
IncidentFlow/
├── client/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── middleware/
│   ├── routes/
│   ├── models/
│   ├── utils/
│   ├── .env.example
│   └── package.json
├── .gitignore
├── README.md
└── SLA_INSTALLATION.txt
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd IncidentFlow
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
PORT=5000
NODE_ENV=development
```

Optional monitoring settings are also available in `.env.example`.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file using `.env.example`.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## SLA Configuration

| Priority | Response Target | Resolution Target |
|---|---:|---:|
| Critical | 15 minutes | 4 hours |
| High | 30 minutes | 8 hours |
| Medium | 2 hours | 24 hours |
| Low | 4 hours | 72 hours |

SLA status includes On Track, At Risk, Breached, and Met.

## Role-Based Access

- **Admin:** Manage incidents, assign engineers, manage users, and access administrative features.
- **Engineer:** View and work on assigned incidents, update statuses, and add comments.

## Security

- Environment variables are kept outside version control.
- Passwords are hashed using bcryptjs.
- Protected routes use JWT authentication.
- Input validation is implemented using Joi.

## Testing

Core workflows including authentication, incident creation, comments, status transitions, assignment, SLA tracking, and service health loading were manually tested.

## Future Improvements

- Automated backend and frontend test coverage
- Advanced analytics and reporting
- Email and notification integration
- Improved monitoring and alerting

---

Developed as a full-stack incident management project.
