# eGov Task Management System - Technical Specification

## 1. System Overview

The eGov Task Management System is a full-stack Next.js web application designed to manage citizen requests and government service workflows. The system facilitates the submission, tracking, processing, and completion of various government service requests through a multi-role interface supporting citizens, officers, and supervisors.

## 2. Technology Stack

- **Frontend**: Next.js 16.2.4 with App Router, React 19.2.4
- **Styling**: Tailwind CSS 4 with custom shadcn/ui components
- **Backend**: Next.js API Routes (Route Handlers)
- **Database**: PostgreSQL with Prisma ORM 5.22.0
- **Authentication**: NextAuth.js 5.0.0-beta.31 with JWT credentials provider
- **Form Handling**: React Hook Form 7.72.1 with Zod 4.3.6 validation
- **Icons**: Lucide React 1.8.0
- **Notifications**: Sonner 2.0.7

### Key Dependencies

- `@base-ui/react`: ^1.4.0 - Base UI components
- `@hookform/resolvers`: ^5.2.2 - Form validation resolvers
- `@prisma/client`: ^5.22.0 - Database client
- `bcryptjs`: ^3.0.3 - Password hashing
- `class-variance-authority`: ^0.7.1 - Component variants
- `clsx`: ^2.1.1 - Class name utility
- `next-themes`: ^0.4.6 - Theme provider
- `sonner`: ^2.0.7 - Toast notifications
- `tailwind-merge`: ^3.5.0 - Tailwind merge utility
- `tw-animate-css`: ^1.4.0 - Animation utilities
- `uuid`: ^13.0.0 - UUID generation

### Dev Dependencies

- `@tailwindcss/postcss`: ^4
- `@types/bcryptjs`: ^3.0.0
- `@types/node`: ^20
- `@types/react`: ^19
- `@types/react-dom`: ^19
- `@types/uuid`: ^11.0.0
- `eslint`: ^9
- `eslint-config-next`: 16.2.4
- `tailwindcss`: ^4
- `typescript`: ^5

## 3. Database Schema

### 3.1 Enums

#### RequestStatus
- `pending` - Initial status when citizen submits request
- `in_review` - Request is being reviewed by officer
- `approved` - Request has been approved
- `rejected` - Request has been rejected
- `completed` - Request has been completed

#### OfficerRole
- `officer` - Regular officer role
- `supervisor` - Supervisor with elevated privileges

### 3.2 Models

#### Category
| Field            | Type      | Description                                    | Constraints          |
|-----------------|-----------|------------------------------------------------|----------------------|
| id              | String    | UUID primary key                               | @default(uuid())     |
| name            | String    | Category name                                | Required             |
| description     | String?   | Category description                        | Optional             |
| deadlineDays    | Int       | Default deadline in days                    | @default(7)        |
| requiredDocuments | String[] | List of required document types         |                     |
| isActive        | Boolean   | Whether category is active                  | @default(true)     |
| createdAt       | DateTime  | Creation timestamp                          | @default(now())    |
| updatedAt       | DateTime  | Last update timestamp                      | @updatedAt          |

**Relations**:
- Has many `Request` records

#### Request
| Field           | Type        | Description                                  | Constraints            |
|-----------------|-------------|----------------------------------------------|-----------------------|
| id              | String      | UUID primary key                            | @default(uuid())     |
| ticketId        | String      | Unique ticket identifier                    | @unique               |
| citizenName     | String      | Citizen's full name                          | Required              |
| citizenEmail    | String      | Citizen's email address                     | Required              |
| citizenPhone    | String      | Citizen's phone number                      | Required              |
| categoryId      | String      | Reference to category                        | Required              |
| description    | String      | Request description                         | Required              |
| status          | RequestStatus | Current status                             | @default(pending)    |
| officerId       | String?     | Reference to assigned officer                | Optional              |
| deadline        | DateTime    | Response deadline                          | Required              |
| officerNotes    | String?     | Notes from officer                           | Optional              |
| createdAt       | DateTime    | Creation timestamp                          | @default(now())       |
| updatedAt       | DateTime    | Last update timestamp                     | @updatedAt             |

**Relations**:
- Belongs to `Category`
- Belongs to `Officer` (optional)
- Has many `Document` records
- Has one `Feedback` record (optional)
- Has many `ActivityLog` records

#### Document
| Field           | Type      | Description                                | Constraints          |
|-----------------|-----------|--------------------------------------------|---------------------|
| id              | String    | UUID primary key                           | @default(uuid())    |
| requestId       | String    | Reference to request                      | Required            |
| fileName        | String    | Original file name                        | Required            |
| filePath        | String    | Storage path                             | Required            |
| fileType        | String    | MIME type                                | Required            |
| createdAt       | DateTime  | Creation timestamp                       | @default(now())   |

**Relations**:
- Belongs to `Request`

#### Officer
| Field           | Type        | Description                              | Constraints            |
|-----------------|-------------|------------------------------------------|-----------------------|
| id              | String      | UUID primary key                         | @default(uuid())     |
| username       | String      | Unique username                        | @unique               |
| password       | String      | Hashed password                       | Required              |
| name           | String      | Officer's full name                   | Required              |
| role           | OfficerRole | Role (officer/supervisor)            | @default(officer)    |
| isActive       | Boolean     | Account status                       | @default(true)       |
| createdAt      | DateTime    | Creation timestamp                  | @default(now())      |
| updatedAt      | DateTime    | Last update timestamp               | @updatedAt            |

**Relations**:
- Has many `Request` records (assigned)
- Has many `ActivityLog` records

#### Feedback
| Field           | Type      | Description                              | Constraints          |
|-----------------|-----------|-------------------------------------------|----------------------|
| id              | String    | UUID primary key                         | @default(uuid())   |
| requestId       | String    | Reference to request                     | @unique             |
| rating          | Int       | Rating (1-5 scale)                       | Required            |
| comment         | String?   | Optional comment                        | Optional             |
| createdAt       | DateTime  | Creation timestamp                       | @default(now())    |

**Relations**:
- Belongs to `Request`

#### ActivityLog
| Field           | Type      | Description                              | Constraints          |
|-----------------|-----------|-------------------------------------------|----------------------|
| id              | String    | UUID primary key                         | @default(uuid())   |
| requestId       | String    | Reference to request                     | Required            |
| action          | String    | Action performed                        | Required            |
| description    | String    | Detailed description                   | Required            |
| officerId      | String?   | Reference to officer                    | Optional            |
| createdAt       | DateTime  | Creation timestamp                       | @default(now())   |

**Relations**:
- Belongs to `Request`
- Belongs to `Officer` (optional)

## 4. API Endpoints

### 4.1 Authentication Endpoints

| Method | Path                    | Description                    | Auth Required |
|--------|-------------------------|--------------------------------|---------------|
| POST   | /api/v1/auth/login     | Officer login credentials      | No            |

### 4.2 Public Endpoints

| Method | Path                      | Description                  | Auth Required |
|--------|---------------------------|------------------------------|---------------|
| GET    | /api/v1/categories       | List active categories       | No            |
| POST   | /api/v1/requests          | Submit new request           | No            |
| GET    | /api/v1/requests/track   | Track request by ticket ID   | No            |
| POST   | /api/v1/feedback         | Submit feedback             | No            |

### 4.3 Officer Endpoints

| Method | Path                        | Description                      | Auth Required | Role       |
|--------|-----------------------------|----------------------------------|--------------|------------|
| GET    | /api/v1/officer/stats       | Get officer dashboard stats      | Yes          | officer    |
| GET    | /api/v1/officer/requests   | List officer's assigned requests| Yes          | officer    |
| GET    | /api/v1/officer/requests/:id| Get request details            | Yes          | officer    |
| PATCH  | /api/v1/officer/requests/:id| Update request status           | Yes          | officer    |

### 4.4 Supervisor Endpoints

| Method | Path                          | Description                    | Auth Required | Role       |
|--------|-------------------------------|--------------------------------|--------------|------------|
| GET    | /api/v1/supervisor/stats      | Get supervisor dashboard stats | Yes          | supervisor |
| GET    | /api/v1/supervisor/officers  | List all officers             | Yes          | supervisor |
| POST   | /api/v1/supervisor/officers  | Create new officer            | Yes          | supervisor |
| GET    | /api/v1/supervisor/officers/:id| Get officer details           | Yes          | supervisor |
| PATCH  | /api/v1/supervisor/officers/:id| Update officer               | Yes          | supervisor |
| GET    | /api/v1/supervisor/categories| List all categories           | Yes          | supervisor |
| POST   | /api/v1/supervisor/categories| Create new category           | Yes          | supervisor |
| GET    | /api/v1/supervisor/categories/:id| Get category details        | Yes          | supervisor |
| PATCH  | /api/v1/supervisor/categories/:id| Update category             | Yes          | supervisor |
| GET    | /api/v1/supervisor/reports   | Get summary reports           | Yes          | supervisor |

## 5. Page Structure

### 5.1 Public Pages

| Path               | Description                         | Components                    |
|--------------------|-------------------------------------|-------------------------------|
| /                  | Landing page                       | Header, Footer, hero content |
| /login             | Officer login page                 | Login form                    |
| /track             | Track request by ticket ID          | Track form, request details   |
| /submit            | Submit new citizen request         | Request submission form      |

### 5.2 Dashboard Pages (Authenticated)

| Path                        | Description                     | Role Required   |
|-----------------------------|----------------------------------|---------------|
| /requests                   | Request list/management         | officer        |
| /requests/:id              | Request detail view             | officer        |
| /supervisor/officers       | Officer management              | supervisor     |
| /supervisor/categories    | Category management             | supervisor     |
| /supervisor/reports       | Supervisor reports              | supervisor     |

## 6. Authentication & Authorization

### 6.1 Authentication Flow

1. Officer visits `/login` page
2. Enters username and password credentials
3. System validates credentials against database (bcrypt comparison)
4. On success, NextAuth.js creates JWT session token
5. Session token stored in HTTP-only cookie
6. Redirect to appropriate dashboard based on role

### 6.2 Role-Based Access Control

- **Officer Role**: Can view and manage assigned requests
- **Supervisor Role**: Full access including officer management, categories, and reports

### 6.3 Route Protection

All protected API routes require valid JWT token. The token contains:
- `sub`: User ID
- `username`: Username
- `role`: Officer role (officer/supervisor)

Protected routes check:
1. JWT token validity
2. Role authorization for supervisor endpoints

## 7. Configuration

### 7.1 Environment Variables

| Variable           | Description                              | Required | Example                                               |
|--------------------|------------------------------------------|----------|-------------------------------------------------------|
| DATABASE_URL       | PostgreSQL connection string            | Yes      | postgresql://postgres:password@localhost:5432/egov    |
| NEXTAUTH_SECRET    | Secret for JWT signing                  | Yes      | (openssl rand -base64 32)                             |
| NEXTAUTH_URL       | Base URL for authentication             | Yes      | http://localhost:3000                                 |

### 7.2 Database Configuration

- Provider: PostgreSQL
- Schema: Public
- migrationsPath: prisma/migrations
- clientPath: node_modules/@prisma/client

## 8. Multi-Tenant Architecture

The system implements multi-tenant isolation through:

### 8.1 Tenant Identification

- Each request includes `X-Tenant-ID` header for tenant context
- JWT token contains tenant information
- Database queries filter by tenant ID where applicable

### 8.2 Data Isolation

- All queries include tenant ID filtering
- Activity logs track tenant context
- RBAC checks include tenant scope

## 9. Request Workflow

### 9.1 Citizen Request Flow

1. Citizen visits `/submit` page
2. Selects category from active categories
3. Fills required information (name, email, phone)
4. Provides description and uploads documents
5. System generates unique ticket ID
6. Request enters `pending` status
7. Deadline calculated from category settings

### 9.2 Officer Workflow

1. Officer views assigned requests at `/requests`
2. Reviews request details and documents
3. Updates status: pending -> in_review -> approved/rejected
4. Adds officer notes
5. On completion, sets status to completed

### 9.3 Tracking Flow

1. Citizen visits `/track` page
2. Enters ticket ID
3. System displays request status and details
4. Citizen can submit feedback after completion

## 10. Development Guidelines

### 10.1 Code Organization

```
src/
├── app/                    # Next.js App Router pages
│   ├── (dashboard)/       # Protected dashboard pages
│   ├── (public)/         # Public pages
│   └── api/v1/           # API routes
│       ├── auth/         # Authentication
│       ├── requests/    # Request management
│       ├── officer/     # Officer endpoints
│       └── supervisor/ # Supervisor endpoints
├── components/
│   ├── shared/          # Shared components
│   └── ui/              # UI components
├── lib/                 # Utilities
└── docs/                # Documentation
```

### 10.2 Naming Conventions

- API Routes: kebab-case (e.g., `my-endpoint`)
- React Components: PascalCase (e.g., `MyComponent`)
- Prisma Models: PascalCase (e.g., `MyModel`)
- Variables: camelCase
- Database fields: snake_case (Prisma handles conversion)

### 10.3 API Response Format

Standard response format:
```typescript
{
  success: boolean,
  data?: T,
  error?: {
    code: string,
    message: string
  }
}
```

### 10.4 Error Codes

| Code                    | HTTP Status | Description                           |
|-------------------------|------------|---------------------------------------|
| UNAUTHORIZED            | 401        | Authentication required               |
| FORBIDDEN              | 403        | Insufficient permissions             |
| NOT_FOUND              | 404        | Resource not found                   |
| VALIDATION_ERROR       | 400        | Input validation failed              |
| INTERNAL_ERROR        | 500        | Server error                          |

## 11. Security Considerations

### 11.1 Authentication Security

- Passwords hashed with bcrypt (cost factor 10)
- JWT tokens expire after 7 days
- Secure HTTP-only cookies
- CSRF protection enabled

### 11.2 Input Validation

- All inputs validated with Zod schemas
- SQL injection prevention via Prisma
- XSS prevention via React escaping

### 11.3 Audit Logging

All significant actions logged to ActivityLog:
- Request status changes
- Officer actions
- Administrative changes

## 12. Future Enhancements

- Redis caching for improved performance
- File upload to cloud storage (S3-compatible)
- Email notifications
- Multi-language support
- Mobile responsive improvements
- Real-time updates with WebSocket
- Advanced reporting dashboards

---

Document Version: 1.0
Last Updated: April 2026