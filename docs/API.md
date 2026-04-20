# eGov Task Management System - API Documentation

## Base URL

```
http://localhost:3000/api/v1
```

## Authentication

Most endpoints require authentication via NextAuth.js JWT token. Include the token in the Authorization header:

```
Authorization: Bearer <token>
```

For supervisor endpoints, the `role` claim in the JWT must be `supervisor`.

## Content Types

- Request: `application/json`
- Response: `application/json`

---

## Public Endpoints

---

### POST /auth/login

Authenticate officer and receive JWT token.

**Request Body:**

```json
{
  "username": "string",
  "password": "string"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "string",
      "name": "string",
      "role": "officer | supervisor"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401):**

```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid username or password"
  }
}
```

**Validation:**

```typescript
{
  username: z.string().min(1),
  password: z.string().min(1)
}
```

---

### GET /categories

Get list of active service categories.

**Success Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "string",
      "description": "string | null",
      "deadlineDays": 7,
      "requiredDocuments": ["KTP", "KK"]
    }
  ]
}
```

**Query Parameters:** None required

---

### POST /requests

Submit a new citizen service request.

**Request Body:**

```json
{
  "citizenName": "string",
  "citizenEmail": "string",
  "citizenPhone": "string",
  "categoryId": "uuid",
  "description": "string"
}
```

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "ticketId": "TKT-2026-000001",
    "citizenName": "string",
    "status": "pending",
    "createdAt": "2026-04-20T10:00:00.000Z"
  }
}
```

**Validation:**

```typescript
{
  citizenName: z.string().min(1).max(100),
  citizenEmail: z.string().email(),
  citizenPhone: z.string().min(10).max(20),
  categoryId: z.string().uuid(),
  description: z.string().min(10).max(2000)
}
```

---

### GET /requests/track

Track a request by ticket ID.

**Query Parameters:**

| Parameter   | Type     | Required | Description            |
|-------------|----------|----------|-------------------------|
| ticketId    | string   | Yes      | Ticket ID (e.g., TKT-XXX)|

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "ticketId": "TKT-2026-000001",
    "category": {
      "name": "string"
    },
    "description": "string",
    "status": "pending | in_review | approved | rejected | completed",
    "createdAt": "2026-04-20T10:00:00.000Z",
    "deadline": "2026-04-27T10:00:00.000Z",
    "updatedAt": "2026-04-20T10:00:00.000Z"
  }
}
```

**Error Response (404):**

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Request not found with this ticket ID"
  }
}
```

---

### POST /feedback

Submit feedback for a completed request.

**Request Headers:** None required (public endpoint)

**Request Body:**

```json
{
  "requestId": "uuid",
  "rating": 5,
  "comment": "string | null"
}
```

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "rating": 5,
    "createdAt": "2026-04-20T10:00:00.000Z"
  }
}
```

**Validation:**

```typescript
{
  requestId: z.string().uuid(),
  rating: z.number().min(1).max(5),
  comment: z.string().max(500).optional()
}
```

**Error Response (400):**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Feedback already submitted or request not completed"
  }
}
```

---

## Officer Endpoints

**All officer endpoints require authentication and role `officer` or `supervisor`.**

---

### GET /officer/stats

Get officer dashboard statistics.

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "totalRequests": 50,
    "pendingRequests": 10,
    "inReviewRequests": 5,
    "completedRequests": 35,
    "rejectedRequests": 2
  }
}
```

---

### GET /officer/requests

Get list of requests assigned to the authenticated officer.

**Query Parameters:**

| Parameter | Type     | Required | Default | Description              |
|-----------|----------|----------|---------|---------------------------|
| status    | string   | No       | -       | Filter by status          |
| page      | number   | No       | 1       | Page number              |
| limit     | number   | No       | 10      | Items per page           |

**Status Values:** `pending`, `in_review`, `approved`, `rejected`, `completed`

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "requests": [
      {
        "id": "uuid",
        "ticketId": "TKT-2026-000001",
        "citizenName": "string",
        "category": {
          "name": "string"
        },
        "status": "pending",
        "createdAt": "2026-04-20T10:00:00.000Z",
        "deadline": "2026-04-27T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

---

### GET /officer/requests/:id

Get detailed information about a specific request.

**Path Parameters:**

| Parameter | Type    | Required | Description          |
|-----------|---------|----------|----------------------|
| id        | uuid    | Yes      | Request ID          |

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "ticketId": "TKT-2026-000001",
    "citizenName": "string",
    "citizenEmail": "string",
    "citizenPhone": "string",
    "category": {
      "id": "uuid",
      "name": "string",
      "requiredDocuments": ["KTP", "KK"]
    },
    "description": "string",
    "status": "pending",
    "deadline": "2026-04-27T10:00:00.000Z",
    "officerNotes": "string | null",
    "createdAt": "2026-04-20T10:00:00.000Z",
    "updatedAt": "2026-04-20T10:00:00.000Z",
    "documents": [
      {
        "id": "uuid",
        "fileName": "string",
        "fileType": "string"
      }
    ],
    "activityLogs": [
      {
        "id": "uuid",
        "action": "status_change",
        "description": "Status changed to in_review",
        "createdAt": "2026-04-20T10:00:00.000Z"
      }
    ]
  }
}
```

**Error Response (404):**

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Request not found"
  }
}
```

---

### PATCH /officer/requests/:id

Update request status and add officer notes.

**Path Parameters:**

| Parameter | Type    | Required | Description          |
|-----------|---------|----------|----------------------|
| id        | uuid    | Yes      | Request ID          |

**Request Body:**

```json
{
  "status": "in_review | approved | rejected | completed",
  "officerNotes": "string | null"
}
```

**Validation:**

```typescript
{
  status: z.enum(["in_review", "approved", "rejected", "completed"]),
  officerNotes: z.string().max(1000).optional()
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "approved",
    "updatedAt": "2026-04-20T10:00:00.000Z"
  }
}
```

**Error Response (403):**

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "You are not authorized to update this request"
  }
}
```

---

## Supervisor Endpoints

**All supervisor endpoints require authentication with role `supervisor`.**

---

### GET /supervisor/stats

Get supervisor dashboard statistics (includes all officers' data).

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "totalRequests": 100,
    "pendingRequests": 15,
    "inReviewRequests": 10,
    "completedRequests": 70,
    "rejectedRequests": 5,
    "totalOfficers": 8,
    "activeOfficers": 7
  }
}
```

---

### GET /supervisor/officers

Get list of all officers.

**Query Parameters:**

| Parameter | Type     | Required | Default | Description              |
|-----------|----------|----------|---------|---------------------------|
| isActive  | boolean  | No       | -       | Filter by active status  |
| page      | number   | No       | 1       | Page number              |
| limit     | number   | No       | 10      | Items per page           |

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "officers": [
      {
        "id": "uuid",
        "username": "string",
        "name": "string",
        "role": "officer",
        "isActive": true,
        "createdAt": "2026-01-01T10:00:00.000Z",
        "_count": {
          "requests": 15
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 8,
      "totalPages": 1
    }
  }
}
```

---

### POST /supervisor/officers

Create a new officer account.

**Request Body:**

```json
{
  "username": "string",
  "password": "string",
  "name": "string",
  "role": "officer | supervisor"
}
```

**Validation:**

```typescript
{
  username: z.string().min(3).max(50),
  password: z.string().min(6).max(100),
  name: z.string().min(1).max(100),
  role: z.enum(["officer", "supervisor"])
}
```

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "username": "string",
    "name": "string",
    "role": "officer",
    "createdAt": "2026-04-20T10:00:00.000Z"
  }
}
```

**Error Response (400):**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Username already exists"
  }
}
```

---

### GET /supervisor/officers/:id

Get officer details by ID.

**Path Parameters:**

| Parameter | Type    | Required | Description          |
|-----------|---------|----------|----------------------|
| id        | uuid    | Yes      | Officer ID          |

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "username": "string",
    "name": "string",
    "role": "officer",
    "isActive": true,
    "createdAt": "2026-01-01T10:00:00.000Z",
    "updatedAt": "2026-04-20T10:00:00.000Z",
    "_count": {
      "requests": 15
    }
  }
}
```

---

### PATCH /supervisor/officers/:id

Update officer information.

**Path Parameters:**

| Parameter | Type    | Required | Description          |
|-----------|---------|----------|----------------------|
| id        | uuid    | Yes      | Officer ID          |

**Request Body:**

```json
{
  "name": "string | null",
  "role": "officer | supervisor | null",
  "isActive": "boolean | null"
}
```

**Note:** At least one field must be provided.

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "string",
    "updatedAt": "2026-04-20T10:00:00.000Z"
  }
}
```

---

### DELETE /supervisor/officers/:id

Deactivate an officer account (soft delete).

**Path Parameters:**

| Parameter | Type    | Required | Description          |
|-----------|---------|----------|----------------------|
| id        | uuid    | Yes      | Officer ID          |

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "isActive": false
  }
}
```

---

### GET /supervisor/categories

Get list of all categories (including inactive).

**Query Parameters:**

| Parameter | Type     | Required | Default | Description              |
|-----------|----------|----------|---------|---------------------------|
| isActive  | boolean  | No       | -       | Filter by active status  |
| page      | number   | No       | 1       | Page number              |
| limit     | number   | No       | 10      | Items per page           |

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "uuid",
        "name": "string",
        "description": "string | null",
        "deadlineDays": 7,
        "requiredDocuments": ["KTP"],
        "isActive": true,
        "createdAt": "2026-01-01T10:00:00.000Z",
        "updatedAt": "2026-04-20T10:00:00.000Z",
        "_count": {
          "requests": 25
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

---

### POST /supervisor/categories

Create a new service category.

**Request Body:**

```json
{
  "name": "string",
  "description": "string | null",
  "deadlineDays": 7,
  "requiredDocuments": ["KTP", "KK"],
  "isActive": true
}
```

**Validation:**

```typescript
{
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  deadlineDays: z.number().min(1).max(90),
  requiredDocuments: z.array(z.string()).default([]),
  isActive: z.boolean().default(true)
}
```

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "string",
    "createdAt": "2026-04-20T10:00:00.000Z"
  }
}
```

---

### GET /supervisor/categories/:id

Get category details by ID.

**Path Parameters:**

| Parameter | Type    | Required | Description          |
|-----------|---------|----------|----------------------|
| id        | uuid    | Yes      | Category ID         |

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "string",
    "description": "string | null",
    "deadlineDays": 7,
    "requiredDocuments": ["KTP"],
    "isActive": true,
    "createdAt": "2026-01-01T10:00:00.000Z",
    "updatedAt": "2026-04-20T10:00:00.000Z",
    "_count": {
      "requests": 25
    }
  }
}
```

---

### PATCH /supervisor/categories/:id

Update category information.

**Path Parameters:**

| Parameter | Type    | Required | Description          |
|-----------|---------|----------|----------------------|
| id        | uuid    | Yes      | Category ID         |

**Request Body:**

```json
{
  "name": "string | null",
  "description": "string | null",
  "deadlineDays": "number | null",
  "requiredDocuments": "string[] | null",
  "isActive": "boolean | null"
}
```

**Note:** At least one field must be provided.

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "string",
    "updatedAt": "2026-04-20T10:00:00.000Z"
  }
}
```

---

### DELETE /supervisor/categories/:id

Delete a category (only if no requests attached).

**Path Parameters:**

| Parameter | Type    | Required | Description          |
|-----------|---------|----------|----------------------|
| id        | uuid    | Yes      | Category ID         |

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "message": "Category deleted successfully"
  }
}
```

**Error Response (400):**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Cannot delete category with existing requests"
  }
}
```

---

### GET /supervisor/reports

Get summary reports for supervisor dashboard.

**Query Parameters:**

| Parameter  | Type     | Required | Default | Description                 |
|------------|----------|----------|---------|----------------------------|
| startDate  | date     | No       | -      | Filter by start date        |
| endDate    | date     | No       | -      | Filter by end date        |

**Date Format:** ISO 8601 (YYYY-MM-DD)

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "summary": {
      "totalRequests": 100,
      "pendingRequests": 15,
      "inReviewRequests": 10,
      "approvedRequests": 50,
      "rejectedRequests": 5,
      "completedRequests": 70
    },
    "byCategory": [
      {
        "categoryName": "string",
        "total": 25,
        "completed": 20,
        "pending": 5
      }
    ],
    "byOfficer": [
      {
        "officerName": "string",
        "total": 15,
        "completed": 12,
        "averageTime": "3.5 days"
      }
    ],
    "trends": [
      {
        "date": "2026-04-01",
        "total": 10,
        "completed": 8
      }
    ]
  }
}
```

---

## Error Codes Reference

| Code                    | HTTP Status | Description                           |
|------------------------|------------|---------------------------------------|
| UNAUTHORIZED            | 401        | Authentication required or token invalid |
| FORBIDDEN              | 403        | Insufficient permissions              |
| NOT_FOUND              | 404        | Resource not found                  |
| VALIDATION_ERROR       | 400        | Input validation failed              |
| INTERNAL_ERROR        | 500        | Server error                         |
| INVALID_CREDENTIALS    | 401        | Wrong username or password           |
| USERNAME_EXISTS       | 400        | Username already exists             |

---

## Rate Limiting

Currently not implemented. For production, implement rate limiting to prevent abuse.

---

## Version History

- v1.0 (April 2026) - Initial API documentation