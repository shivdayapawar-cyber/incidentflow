# IncidentFlow – Incident Management & Service Monitoring System

IncidentFlow is a MERN-stack web application designed to help teams manage technical incidents and monitor the health of their services. It provides a centralized platform to report, track, assign, and resolve incidents while monitoring service availability and tracking Service Level Agreements (SLAs).

## Live Demo

The IncidentFlow application is deployed and accessible online.

- **Frontend (Live Website):** https://incidentflow-rho.vercel.app
- **Backend (API):** https://incidentflow-api-jo9a.onrender.com
- **GitHub Repository:** https://github.com/shivdayapawar-cyber/incidentflow

**Note:** The backend is hosted on Render's free tier, so the first request after inactivity may take some time to respond.

## Features

- User registration and login with JWT authentication.
- Role-based access for Admin and Engineer.
- Dashboard for incident and service overview.
- Create, view, filter, and manage incidents.
- Incident assignment and status management.
- Comments and incident activity history.
- Root Cause Analysis (RCA).
- Automated service health monitoring.
- Automatic critical incident creation when a monitored service goes down.
- SLA tracking for incident response and resolution.
- Analytics and CSV export.
- Dark mode and responsive user interface.

## Technologies Used

**Frontend**
- React.js
- Vite
- React Router
- Axios
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Authentication and Validation**
- JSON Web Token (JWT)
- bcryptjs
- Joi

**Development Tools**
- Visual Studio Code
- Code0 VS Code Extension
- Git and GitHub

## Application Architecture

IncidentFlow follows a client-server architecture.

1. The React frontend provides the user interface and sends API requests using Axios.
2. The Express.js backend receives requests and handles application logic.
3. Authentication middleware verifies JWT tokens and controls access to protected routes.
4. Joi validates incoming request data.
5. Mongoose communicates with MongoDB to store and retrieve application data.
6. The monitoring service periodically checks registered services and updates their health status.

### Architecture Overview

```text
              User
                |
                v
       React.js Frontend
          (Vite + Axios)
                |
                v
        Express.js REST API
                |
       +--------+--------+
       |        |        |
       v        v        v
   Authentication Validation Routes
     (JWT)       (Joi)
       |        |        |
       +--------+--------+
                |
                v
          Mongoose ODM
                |
                v
             MongoDB

       Background Monitoring
                |
                v
       Service Health Checks
                |
                v
       Status Updates / Incidents
```

## Project Structure

```text
IncidentFlow/
|
|-- client/
|   |-- src/
|   |-- .env.example
|   |-- package.json
|
|-- server/
|   |-- config/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |-- utils/
|   |-- schemas.js
|   |-- server.js
|   |-- .env.example
|   |-- package.json
|
|-- .gitignore
|-- README.md
|-- SLA_INSTALLATION.txt
```

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js and npm
- MongoDB database (local or MongoDB Atlas)
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/shivdayapawar-cyber/incidentflow.git
cd incidentflow
```

### 2. Backend Setup

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using the provided `.env.example` file.

Configure the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
NODE_ENV=development
```

Optional monitoring variables can be configured using the names and values documented in `server/.env.example`.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open a separate terminal from the project root directory.

Navigate to the client directory:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory using `client/.env.example`.

Configure the backend API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal by Vite.

## SLA Configuration

IncidentFlow uses priority-based response and resolution targets.

| Priority | Response Target | Resolution Target |
|---|---:|---:|
| Critical | 15 minutes | 4 hours |
| High | 30 minutes | 8 hours |
| Medium | 2 hours | 24 hours |
| Low | 4 hours | 72 hours |

The application tracks SLA performance using statuses such as On Track, At Risk, Breached, and Met.

## Role-Based Access

**Admin**
- Access administrative features.
- Manage and assign incidents.
- Access user management functionality.

**Engineer**
- Access incident management functionality.
- Update incident statuses.
- Add comments and participate in incident tracking.

## Security and Validation

- Passwords are hashed using bcryptjs.
- JWT authentication protects restricted API routes.
- Role-based middleware controls access to administrative routes.
- Joi schemas validate incoming request data.
- Environment variables are used for sensitive configuration.
- `.env` files are excluded from version control.

## Testing and Debugging

During development, I reviewed and checked the backend configuration, database connection, authentication and validation implementation, and service monitoring logic.

I also ran the backend locally and investigated startup and monitoring-related errors.

The application should be tested through its major workflows, including:

- User registration and login.
- Incident creation and status updates.
- Incident assignment and comments.
- SLA status tracking.
- Service health monitoring.
- Automatic incident creation when a service goes down.

**Note:** These workflows should be considered verified only after successfully testing them in the running application. Automated test coverage is a future improvement.

## AI Development Experience – Code0

I used the Code0 VS Code extension as an AI-assisted development tool during the development and debugging of IncidentFlow. It helped me understand the existing codebase, review implementation logic, and investigate technical issues.

The following are four development activities where I used Code0:

### 1. Understanding the Project Architecture

- **Code0 assistance:** Used Code0 to explore the repository structure and understand the responsibilities of the frontend, backend, routes, models, and middleware.
- **Independent verification:** Reviewed the project folders and important files, including `server.js`, route files, models, and middleware.
- **Outcome:** Developed a better understanding of the application's architecture and request flow.

### 2. Reviewing Backend Validation and Error Handling

- **Code0 assistance:** Used Code0 to understand and review backend request validation and error-handling implementation.
- **Independent verification:** Inspected Joi schemas, validation middleware, authentication middleware, and error middleware.
- **Outcome:** Understood how incoming data is validated and how API errors are handled.

### 3. Investigating Service Monitoring Logic

- **Code0 assistance:** Used Code0 to understand and review the service monitoring implementation.
- **Independent verification:** Inspected `monitoringService.js`, Service model, and Incident model to understand health-check intervals, timeout handling, service status updates, and automatic incident creation.
- **Outcome:** Improved my understanding of background monitoring and incident generation.

### 4. Debugging and Verifying Backend Behavior

- **Code0 assistance:** Used Code0 during debugging to investigate backend configuration and monitoring-related issues.
- **Independent verification:** Reviewed the relevant configuration and service files and ran the backend locally to check its startup behavior.
- **Outcome:** Investigated and resolved the backend startup/monitoring issue encountered during development and checked that the backend started successfully afterward.

### Responsible Use of AI

Code0 was used as a development assistant, not as a replacement for understanding or verification. I reviewed the relevant implementation, inspected project files, and ran the application locally. I take responsibility for understanding and explaining the implementation.

## Application Screenshots

### Dashboard

![IncidentFlow Dashboard](screenshots/dashboard.png)

### Incident Management

![Incident Management](screenshots/incidents.png)

### Service Monitoring

![Service Monitoring](screenshots/services.png)

## Known Limitations

- Automated unit and integration test coverage is not yet implemented.
- Email and external notification integrations are not currently available.
- Incident and user listing APIs do not currently implement pagination.
- Service monitoring uses periodic HTTP health checks and basic response-based status classification.
- Advanced monitoring analytics and alerting can be improved further.

## Future Improvements

- Automated backend and frontend test coverage.
- Advanced analytics and reporting.
- Email and notification integration.
- Improved monitoring and alerting.
- Additional security and performance improvements.

## Repository

**GitHub:** https://github.com/shivdayapawar-cyber/incidentflow

## Author

**Shivadaya Rajkumar Pawar**

Developed as a MERN-stack incident management and service monitoring project.