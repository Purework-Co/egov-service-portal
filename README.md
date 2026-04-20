# eGov Task Management System

A full-stack Next.js web application for managing citizen requests and government service workflows in Indonesian local government (e-government).

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Application Flow](#application-flow)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Development](#development)
- [Deployment](#deployment)
- [License](#license)

---

## Overview

The eGov Task Management System facilitates the submission, tracking, processing, and completion of various government service requests through a multi-role interface. Citizens can submit requests online and track their progress, while government officers and supervisors manage workflows efficiently.

This system is designed for Indonesian local government offices (PEMERINTAH DAERAH) to digitally manage citizen service requests like KTP, KK, business permits, etc.

---

## Features

### Citizen Features
- Browse available service categories
- Submit new service requests online
- Track request status via ticket ID
- Copy tracking ID to clipboard with one click
- Submit feedback on completed requests

### Officer Features
- View and manage assigned requests
- Auto-assignment based on lowest workload
- Update request status (in review, approved, rejected, completed)
- Add officer notes to requests
- View personal dashboard statistics

### Supervisor Features
- Full access to all requests and reports
- Manage officer accounts (create, update, deactivate)
- Manage service categories
- Generate summary reports
- View officer performance metrics

### System Features
- JWT-based authentication
- Role-based access control (RBAC)
- Request workflow with status tracking
- Activity logging
- Multi-tenant ready architecture
- **Language switching (EN/ID)** - Full bilingual support
- **NProgress navigation bar** - Visual loading indicator
- **Metadata/OG/SEO** - Search engine optimization
- **Auto-refresh** - On admin actions
- **Toast notifications** - Real-time feedback

### Functional Requirements Summary

**FR-001**: Citizen submits request at /submit form
**FR-002**: System generates unique Ticket ID
**FR-003**: Auto-assign to officer with lowest workload
**FR-004**: Officer processes request at /officer dashboard
**FR-005**: Officer updates status (pending → in_review → approved/rejected → completed)
**FR-006**: Citizen tracks at /track with Ticket ID
**FR-007**: Supervisor manages officers and categories
**FR-008**: Generate reports and analytics
**FR-009**: Activity logging for all actions
**FR-010**: Citizen feedback on completed requests
**FR-011**: Multi-language support (EN/ID)
**FR-012**: Copy tracking ID functionality

---

## Application Flow

### Citizen Request Flow

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐     ┌──────────────┐
│   Citizen   │────▶│ Submit Form  │────▶│ Auto-Assign    │────▶│   Officer    │
│  visits /   │     │  /submit     │     │ to Lowest      │     │  Receives   │
│   landing   │     │  fills form  │     │ Workload       │     │  Request    │
└─────────────┘     └──────────────┘     └─────────────────┘     └──────────���───┘
                                                                        │
                               ┌────────────────────────────────────────┘
                               ▼
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐     ┌──────────────┐
│   Citizen   │◀────│  Track at   │◀────│ Request Status  │◀────│   Officer    │
│  receives  │     │   /track    │     │    Updated      │     │   Updates    │
│  Ticket ID  │     │  ?id=TICKET │     │                 │     │    Status    │
└─────────────┘     └──────────────┘     └─────────────────┘     └──────────────┘

Status Flow: pending → in_review → approved → completed
                              ↓
                          rejected
```

### Officer Workflow

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐     ┌──────────────┐
│   Officer   │────▶│   Login     │────▶│  View Assigned  │────▶│   Process   │
│             │     │  /login     │     │   Requests      │     │   Request   │
└─────────────┘     └──────────────┘     └─────────────────┘     └──────────────┘
                                                                        │
                               ┌────────────────────────────────────────┘
                               ▼
                        ┌──────────────┐
                        │ Update Status│
                        │ Add Notes    │
                        └──────────────┘
```

### Supervisor Workflow

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐     ┌──────────────┐
│  Supervisor │────▶│   Login     │────▶│    Dashboard    │────▶│   Manage    │
│             │     │  /login     │     │   /supervisor   │     │   Officers  │
└─────────────┘     └──────────────┘     └─────────────────┘     └──────────────┘
        │                                                               │
        └───────────────────────────────────────────────────────────────┘
                        ┌──────────────┐     ┌─────────────────┐
                        │   Manage     │────▶│   Generate      │
                        │  Categories  │     │    Reports      │
                        └──────────────┘     └─────────────────┘
```

---

## Technology Stack

- **Framework**: Next.js 16.2.4 with App Router
- **Language**: TypeScript
- **UI**: React 19.2.4 + Tailwind CSS 4
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js 5.0 with JWT
- **Form Validation**: React Hook Form + Zod
- **i18n**: next-intl for internationalization
- **Navigation**: NProgress for progress bar

### Key Dependencies

```json
{
  "dependencies": {
    "next": "16.2.4",
    "react": "19.2.4",
    "@prisma/client": "5.22.0",
    "next-auth": "5.0.0-beta.31",
    "bcryptjs": "3.0.3",
    "zod": "4.3.6",
    "react-hook-form": "7.72.1",
    "lucide-react": "1.8.0",
    "sonner": "2.0.7",
    "next-intl": "3.26.5",
    "nprogress": "0.2.0"
  }
}
```

---

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- PostgreSQL 14.x or higher
- npm 9.x or higher

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sdlc-web-egov
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/egov?schema=public"
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Generate Prisma client**
   ```bash
   npx prisma generate
   ```

5. **Run database migrations**
   ```bash
   npx prisma migrate dev --name init
   ```

6. **Start development server**
   ```bash
   npm run dev
   ```

7. **Access the application**
   - Public portal: http://localhost:3000
   - Login: http://localhost:3000/login

---

## Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (dashboard)/            # Protected dashboard pages
│   │   ├── layout.tsx         # Dashboard layout with sidebar
│   │   ├── page.tsx          # Redirect to appropriate dashboard
│   │   ├── requests/         # Request management
│   │   └── supervisor/       # Supervisor management
│   │       ├── categories/   # Category management
│   │       ├── officers/    # Officer management
│   │       └── reports/      # Reports dashboard
│   ├── (public)/             # Public pages
│   │   ├── login/           # Login page
│   │   ├── submit/          # Submit request
│   │   └── track/           # Track request
│   ├── api/                 # API Routes
│   │   └── v1/             # API v1
│   │       ├── auth/         # Authentication
│   │       ├── categories/   # Public categories
│   │       ├── requests/     # Request management
│   │       ├── officer/      # Officer endpoints
│   │       └── supervisor/   # Supervisor endpoints
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx            # Landing page
├── components/
│   ├── shared/              # Shared components
│   │   ├── Header.tsx      # Navigation header
│   │   └── Footer.tsx      # Footer
│   └── ui/                 # Reusable UI components
│       ├── button.tsx      # Button
│       ├── input.tsx       # Input field
│       ├── select.tsx      # Select dropdown
│       ├── card.tsx        # Card
│       ├── table.tsx        # Table
│       └── ...
├── lib/
│   ├── db.ts               # Prisma client singleton
│   └── utils.ts           # Utility functions
└── docs/                  # Documentation
    ├── TECHNICAL-SPEC.md  # Technical specification
    ├── API.md            # API documentation
    └── DEPLOYMENT.md     # Deployment guide
```

---

## Database Schema

### Models

| Model         | Description                           |
|--------------|--------------------------------------|
| Category     | Service categories                   |
| Request      | Citizen service requests              |
| Document    | Uploaded documents                 |
| Officer     | System users (officers/supervisors)   |
| Feedback    | Citizen feedback                  |
| ActivityLog | Request activity history         |

### Enums

```prisma
enum RequestStatus {
  pending
  in_review
  approved
  rejected
  completed
}

enum OfficerRole {
  officer
  supervisor
}
```

### Relationships

- Category has many Requests
- Request belongs to Category
- Request belongs to Officer (assigned)
- Request has many Documents
- Request has one Feedback
- Request has many ActivityLogs

---

## API Endpoints

### Public Endpoints

| Method | Endpoint                  | Description                      |
|--------|---------------------------|----------------------------------|
| POST   | /api/v1/auth/login       | Officer login                  |
| GET    | /api/v1/categories       | List active categories         |
| POST   | /api/v1/requests        | Submit new request             |
| GET    | /api/v1/requests/track  | Track request by ticket ID    |
| POST   | /api/v1/feedback        | Submit feedback               |

### Officer Endpoints (Authenticated)

| Method | Endpoint                       | Description                  |
|--------|--------------------------------|-------------------------------|
| GET    | /api/v1/officer/stats        | Dashboard statistics         |
| GET    | /api/v1/officer/requests    | List assigned requests       |
| GET    | /api/v1/officer/requests/:id| Request details             |
| PATCH  | /api/v1/officer/requests/:id| Update request status      |

### Supervisor Endpoints (Authenticated)

| Method | Endpoint                          | Description             |
|--------|-----------------------------------|------------------------|
| GET    | /api/v1/supervisor/stats         | Dashboard stats       |
| GET    | /api/v1/supervisor/officers    | List officers        |
| POST   | /api/v1/supervisor/officers   | Create officer      |
| GET    | /api/v1/supervisor/categories| List categories     |
| POST   | /api/v1/supervisor/categories| Create category    |
| GET    | /api/v1/supervisor/reports   | Summary reports    |

---

## Authentication

### Login Flow

1. Officer enters username and password at `/login`
2. System validates credentials via bcrypt comparison
3. NextAuth.js creates JWT session token
4. Token stored in HTTP-only cookie
5. Redirect to role-based dashboard

### Role-Based Access Control

- **Officer**: Can manage assigned requests
- **Supervisor**: Full system access

### Protected Routes

All `/supervisor/*` routes require supervisor role JWT claim.

---

## Development

### Running Tests

```bash
# Run ESLint
npm run lint

# Type check
npx tsc --noEmit
```

### Database Operations

```bash
# Create new migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio
```

### Building for Production

```bash
# Build Next.js application
npm run build

# Start production server
npm run start
```

---

## Deployment

### Local Development

```bash
npm run dev
```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d --build
```

### Production

1. Build the application: `npm run build`
2. Configure environment variables
3. Run migrations: `npx prisma migrate deploy`
4. Start with PM2 or similar process manager

See `docs/DEPLOYMENT.md` for detailed deployment instructions.

---

## License

MIT License - See LICENSE file for details.

---

## Version

v0.3.0 - April 2026

---

## Support

For issues and questions:
- Create an issue on GitHub
- Check documentation in `docs/` directory