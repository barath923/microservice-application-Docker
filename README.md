# Employee Management System - Microservices Architecture

A complete end-to-end Employee Management System built with TypeScript using microservices architecture. The system runs perfectly in Bolt's WebContainer environment using Supabase as the database.

## 🏗️ Architecture Overview

This is a microservices application with the following services:

```
┌─────────────────┐
│   Frontend      │ (React + Vite + Bootstrap)
│   Port: 5173    │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  API Gateway    │ (Express + JWT validation)
│   Port: 3000    │
└────────┬────────┘
         │
    ┌────┴────┬────────────┬─────────────┐
    ↓         ↓            ↓             ↓
┌────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐
│  Auth  │ │Employee  │ │Department│ │Notification│
│Service │ │Service   │ │Service   │ │Service     │
│:3001   │ │:3002     │ │:3003     │ │:3004       │
└────────┘ └──────────┘ └──────────┘ └────────────┘
    │           │            │              │
    └───────────┴────────────┴──────────────┘
                     ↓
            ┌─────────────────┐
            │   Supabase DB   │
            └─────────────────┘
```

## 🎯 Features

### Services

1. **API Gateway** (Port 3000)
   - Single entry point for all API requests
   - JWT token validation
   - Request routing to microservices
   - Correlation ID tracking
   - Centralized error handling

2. **Auth Service** (Port 3001)
   - User authentication with JWT
   - User registration (Admin only)
   - Password hashing with BCrypt
   - Token generation and verification

3. **Department Service** (Port 3003)
   - CRUD operations for departments
   - Role-based access control
   - Department validation

4. **Employee Service** (Port 3002)
   - Full CRUD for employees
   - Pagination and sorting
   - Search by name, email, or employee code
   - Filter by department and status
   - Soft delete functionality
   - Cross-service department validation
   - Event publishing for notifications

5. **Notification Service** (Port 3004)
   - Receives employee events
   - Logs notifications to database
   - Simulates email notifications
   - Notification history tracking

### Frontend Features

- **Login Page**: Authentication with demo accounts
- **Dashboard**: Statistics cards (total employees, active/inactive, departments)
- **Employees Management**:
  - List with search, filter, and pagination
  - Create/Edit employee forms
  - Status toggle (Active/Inactive)
  - Soft delete
- **Departments Management**:
  - List departments
  - Create/Edit/Delete (Admin only)

### Security & Permissions

- **ADMIN**: Full access to all features
- **HR**: Can manage employees and view departments
- **MANAGER**: Read-only access to employees and departments

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and pnpm installed
- Supabase account (database is pre-configured in Bolt)

### Installation

1. **Install dependencies:**

```bash
pnpm install
```

2. **Seed the database:**

```bash
pnpm seed
```

This creates:
- 3 demo users (admin, hr, manager)
- 3 departments (Engineering, HR, Sales)
- 5 sample employees

### Running the Application

**Start all services and frontend:**

```bash
pnpm dev
```

This starts:
- API Gateway on http://localhost:3000
- Auth Service on http://localhost:3001
- Employee Service on http://localhost:3002
- Department Service on http://localhost:3003
- Notification Service on http://localhost:3004
- Frontend on http://localhost:5173

### Demo Accounts

| Username | Password   | Role    | Permissions                                  |
|----------|------------|---------|----------------------------------------------|
| admin    | admin123   | ADMIN   | Full access to all features                  |
| hr       | hr123      | HR      | Manage employees, view departments           |
| manager  | manager123 | MANAGER | Read-only access to employees & departments  |

## 📁 Project Structure

```
employee-management-ms/
├── apps/
│   ├── api-gateway/         # API Gateway service
│   ├── auth-service/        # Authentication service
│   ├── employee-service/    # Employee management service
│   ├── department-service/  # Department management service
│   ├── notification-service/# Notification handling service
│   └── frontend/            # React frontend application
├── packages/
│   └── shared/              # Shared types, DTOs, and utilities
├── scripts/
│   └── seed.js              # Database seeding script
├── .env                     # Environment variables
├── package.json             # Root package.json with workspace scripts
├── pnpm-workspace.yaml      # pnpm workspace configuration
└── README.md                # This file
```

## 🔧 Technology Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT + BCrypt
- **API Communication**: Axios
- **Validation**: class-validator

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **UI Library**: React Bootstrap
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **State Management**: React Context API

### DevOps
- **Monorepo**: pnpm workspaces
- **Process Manager**: concurrently
- **Development**: ts-node-dev

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - Login with username/password
- `POST /api/auth/register` - Register new user (Admin only)
- `GET /api/auth/me` - Get current user info

### Employees
- `GET /api/employees` - List employees (with pagination, search, filter)
- `POST /api/employees` - Create employee (Admin, HR)
- `GET /api/employees/:id` - Get employee details
- `PUT /api/employees/:id` - Update employee (Admin, HR)
- `PATCH /api/employees/:id/status` - Update employee status (Admin, HR)
- `DELETE /api/employees/:id` - Soft delete employee (Admin, HR)

### Departments
- `GET /api/departments` - List all departments
- `POST /api/departments` - Create department (Admin only)
- `GET /api/departments/:id` - Get department details
- `PUT /api/departments/:id` - Update department (Admin only)
- `DELETE /api/departments/:id` - Delete department (Admin only)

### Notifications
- `GET /api/notifications/notifications` - Get recent notifications
- `GET /api/notifications/notifications/employee/:id` - Get employee notifications

## 🛠️ Development

### Building the Project

```bash
pnpm build
```

Builds all services and the frontend for production.

### Running Tests

```bash
pnpm test
```

Runs tests for all services.

### Health Checks

Each service has a health check endpoint:
- API Gateway: http://localhost:3000/health
- Auth Service: http://localhost:3001/health
- Employee Service: http://localhost:3002/health
- Department Service: http://localhost:3003/health
- Notification Service: http://localhost:3004/health

## 🎨 Design Decisions

1. **Microservices Architecture**: Each service has a single responsibility and can be scaled independently
2. **API Gateway Pattern**: Centralized entry point for authentication and routing
3. **Event-Driven**: Employee service publishes events to notification service
4. **Supabase**: Used for easy setup in Bolt environment with RLS for security
5. **JWT Authentication**: Stateless authentication with role-based access control
6. **Soft Delete**: Employees are marked as deleted rather than permanently removed
7. **Correlation IDs**: Request tracking across services for debugging

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with BCrypt
- Role-based access control (RBAC)
- Row Level Security (RLS) on database tables
- Input validation on all endpoints
- CORS configuration
- Secure environment variable handling

## 📝 Database Schema

### Users Table
- id (UUID, primary key)
- username (unique)
- password_hash
- role (ADMIN, HR, MANAGER)
- created_at

### Departments Table
- id (UUID, primary key)
- name (unique)
- description
- created_at, updated_at

### Employees Table
- id (UUID, primary key)
- employee_code (unique)
- full_name
- email (unique)
- phone
- department_id (foreign key)
- title
- salary
- status (ACTIVE, INACTIVE)
- is_deleted (boolean)
- created_at, updated_at
- created_by, updated_by

### Notifications Table
- id (UUID, primary key)
- event_type
- employee_id
- employee_name
- employee_email
- performed_by
- created_at

## 🐛 Troubleshooting

### Services won't start
- Check if all ports (3000-3004, 5173) are available
- Ensure environment variables are set correctly in .env

### Database connection fails
- Verify SUPABASE_URL and SUPABASE_ANON_KEY in .env
- Check Supabase project is active

### Frontend can't reach API
- Ensure API Gateway is running on port 3000
- Check CORS configuration

## 📄 License

MIT License

## 👥 Contributing

This is a demonstration project. Feel free to fork and modify for your needs.

---

Built with ❤️ using TypeScript, React, and Supabase
