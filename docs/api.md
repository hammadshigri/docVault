# DocVault API Documentation

Base URL: `http://localhost:5000/api`

## Table of Contents

1. [Authentication](#authentication)
2. [Documents](#documents)
3. [Categories](#categories)
4. [Notifications](#notifications)
5. [Socket.io Events](#socketio-events)
6. [Error Handling](#error-handling)

---

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### POST /auth/register

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Validation Rules:**
- `name`: Required, 2-100 characters
- `email`: Required, valid email format
- `password`: Required, minimum 8 characters, at least one uppercase, one lowercase, one number

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "name": "John Doe",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400` - Validation error (missing/invalid fields)
- `409` - Email already exists

---

### POST /auth/login

Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "name": "John Doe",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400` - Missing email or password
- `401` - Invalid credentials

---

### GET /auth/me

Get current authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "name": "John Doe",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `401` - Invalid or missing token

---

## Documents

### POST /documents/upload

Upload a new document.

**Headers:**
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Form Data:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| file | File | Yes | The file to upload (max 10MB) |
| name | String | Yes | Document name |
| category | String | Yes | Category name |
| description | String | No | Document description |

**Allowed File Types:**
- Images: jpeg, jpg, png, gif, webp
- Documents: pdf
- Text: txt, doc, docx

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "document": {
      "id": "uuid",
      "userId": "user-uuid",
      "name": "My Document",
      "description": "A sample document",
      "category": "Reports",
      "s3Key": "documents/user-id/timestamp-uuid.pdf",
      "s3Url": "https://bucket.s3.region.amazonaws.com/...",
      "fileSize": 1024000,
      "fileType": "application/pdf",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400` - Missing required fields or no file
- `400` - File too large (>10MB)
- `400` - Invalid file type
- `401` - Not authenticated
- `500` - S3 upload failed

---

### GET /documents

Get list of documents with pagination and filtering.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | Number | 1 | Page number |
| limit | Number | 10 | Items per page (max 50) |
| category | String | - | Filter by category |
| search | String | - | Search by name |

**Example:** `GET /documents?page=1&limit=10&category=Reports&search=quarterly`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "documents": [
      {
        "id": "uuid",
        "userId": "user-uuid",
        "name": "Quarterly Report",
        "description": "Q1 2024 report",
        "category": "Reports",
        "s3Key": "documents/...",
        "s3Url": "https://...",
        "signedUrl": "https://...?X-Amz-Signature=...",
        "fileSize": 1024000,
        "fileType": "application/pdf",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ]
  },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

---

### GET /documents/:id

Get a single document by ID.

**Headers:** `Authorization: Bearer <token>`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "document": {
      "id": "uuid",
      "userId": "user-uuid",
      "name": "My Document",
      "description": "Description",
      "category": "Reports",
      "s3Key": "documents/...",
      "s3Url": "https://...",
      "signedUrl": "https://...?X-Amz-Signature=...",
      "fileSize": 1024000,
      "fileType": "application/pdf",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `401` - Not authenticated
- `403` - Access denied (not owner)
- `404` - Document not found

---

### PUT /documents/:id

Update document metadata.

**Headers:**
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "name": "Updated Name",
  "description": "Updated description",
  "category": "New Category"
}
```

All fields are optional - only include fields you want to update.

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "document": {
      "id": "uuid",
      "name": "Updated Name",
      "description": "Updated description",
      "category": "New Category",
      ...
    }
  }
}
```

**Error Responses:**
- `401` - Not authenticated
- `403` - Access denied
- `404` - Document not found

---

### DELETE /documents/:id

Delete a document.

**Headers:** `Authorization: Bearer <token>`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Document deleted successfully"
  }
}
```

**Error Responses:**
- `401` - Not authenticated
- `403` - Access denied
- `404` - Document not found

---

## Categories

### GET /categories

Get list of all categories.

**Headers:** `Authorization: Bearer <token>`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "uuid",
        "name": "Reports",
        "color": "#3B82F6"
      },
      {
        "id": "uuid",
        "name": "Images",
        "color": "#10B981"
      }
    ]
  }
}
```

---

## Notifications

### GET /notifications

Get list of notifications with pagination.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | Number | 1 | Page number |
| limit | Number | 20 | Items per page (max 50) |

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "userId": "user-uuid",
        "type": "document_uploaded",
        "title": "Document Uploaded",
        "message": "\"Report.pdf\" has been uploaded successfully.",
        "read": false,
        "metadata": {
          "documentId": "doc-uuid",
          "documentName": "Report.pdf"
        },
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "unreadCount": 5
  },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 15,
    "totalPages": 1
  }
}
```

---

### GET /notifications/unread-count

Get unread notification count only.

**Headers:** `Authorization: Bearer <token>`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "unreadCount": 5
  }
}
```

---

### PUT /notifications/:id/read

Mark a single notification as read.

**Headers:** `Authorization: Bearer <token>`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "notification": {
      "id": "uuid",
      "read": true,
      ...
    }
  }
}
```

**Error Responses:**
- `401` - Not authenticated
- `403` - Access denied
- `404` - Notification not found

---

### PUT /notifications/read-all

Mark all notifications as read.

**Headers:** `Authorization: Bearer <token>`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "All notifications marked as read",
    "count": 5
  }
}
```

---

## Socket.io Events

### Connection

Connect to Socket.io with JWT authentication:

```javascript
const socket = io('http://localhost:5000', {
  auth: { token: 'your-jwt-token' },
  transports: ['websocket', 'polling']
});
```

### Server → Client Events

#### document:uploaded
Emitted when a document is uploaded.
```json
{
  "document": { ... },
  "message": "New document uploaded"
}
```

#### document:updated
Emitted when a document is updated.
```json
{
  "document": { ... },
  "message": "Document updated"
}
```

#### document:deleted
Emitted when a document is deleted.
```json
{
  "documentId": "uuid",
  "message": "Document deleted"
}
```

#### notification:new
Emitted when a new notification is created.
```json
{
  "notification": {
    "id": "uuid",
    "type": "document_uploaded",
    "title": "Document Uploaded",
    "message": "...",
    ...
  }
}
```

#### user:online
Emitted when a user comes online.
```json
{
  "userId": "uuid"
}
```

#### user:offline
Emitted when a user goes offline.
```json
{
  "userId": "uuid"
}
```

---

## Error Handling

### Error Response Format

All errors follow this format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message"
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `MISSING_FIELDS` | 400 | Required fields missing |
| `NO_FILE` | 400 | No file uploaded |
| `FILE_TOO_LARGE` | 400 | File exceeds size limit |
| `INVALID_FILE_TYPE` | 400 | File type not allowed |
| `NOT_AUTHENTICATED` | 401 | No token provided |
| `INVALID_TOKEN` | 401 | Token is invalid |
| `TOKEN_EXPIRED` | 401 | Token has expired |
| `ACCESS_DENIED` | 403 | Not authorized |
| `DOCUMENT_NOT_FOUND` | 404 | Document doesn't exist |
| `NOTIFICATION_NOT_FOUND` | 404 | Notification doesn't exist |
| `USER_EXISTS` | 409 | Email already registered |
| `INTERNAL_ERROR` | 500 | Server error |

### Example Error Response

```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

---

## Rate Limiting

Currently, no rate limiting is implemented. For production, consider adding:
- Request rate limiting per IP
- Upload rate limiting per user
- API key authentication for external integrations

---

## Health Check

### GET /health

Check server status.

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```
