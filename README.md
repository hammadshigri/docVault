# DocVault - Document Management System

A modern, real-time document management system built with Next.js, Express.js, and Socket.io. This application allows users to upload, manage, and organize documents with real-time synchronization across multiple browser tabs/windows.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=flat&logo=express&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat&logo=socket.io&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat&logo=redis&logoColor=white)
![AWS S3](https://img.shields.io/badge/AWS_S3-569A31?style=flat&logo=amazon-s3&logoColor=white)

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Features](#-features)
3. [Tech Stack](#-tech-stack)
4. [Project Structure](#-project-structure)
5. [Prerequisites](#-prerequisites)
6. [Installation & Setup](#-installation--setup)
7. [Environment Variables](#-environment-variables)
8. [Database Setup](#-database-setup)
9. [AWS S3 Setup](#-aws-s3-setup)
10. [Redis Setup](#-redis-setup)
11. [Socket.io Setup](#-socketio-setup)
12. [Running the Application](#-running-the-application)
13. [API Documentation](#-api-documentation)
14. [Socket.io Events](#-socketio-events)
15. [Testing](#-testing)
16. [Troubleshooting](#-troubleshooting)

---

## 📖 Project Overview

**DocVault** is a full-stack document management system that enables users to:

- **Register and authenticate** using secure JWT-based authentication
- **Upload documents** to AWS S3 cloud storage with automatic metadata extraction
- **Organize documents** by categories with search and filter capabilities
- **Receive real-time updates** when documents are created, updated, or deleted
- **View notifications** for all document activities in real-time

### Key Highlights

- **Real-time synchronization** using Socket.io - changes appear instantly in all open tabs
- **Redis caching** for improved performance with automatic fallback to database
- **Secure file storage** using AWS S3 with pre-signed URLs for private access
- **Responsive design** that works on desktop, tablet, and mobile devices

---

## ✨ Features

### Core Features
| Feature | Description |
|---------|-------------|
| **User Authentication** | Secure JWT-based registration and login with password hashing (bcrypt) |
| **Document Upload** | Drag-and-drop file upload with progress indicator, supports images, PDFs, and text files |
| **Document Management** | View, edit metadata, and delete documents with confirmation |
| **Category Organization** | Pre-defined categories with color coding for easy organization |
| **Search & Filter** | Real-time search by document name and filter by category |
| **Pagination** | Efficiently browse large document collections with page navigation |

### Real-Time Features
| Feature | Description |
|---------|-------------|
| **Live Updates** | Document changes sync instantly across all connected clients via Socket.io |
| **Real-Time Notifications** | Bell icon with unread count, notification dropdown with mark as read |
| **Connection Status** | Visual indicator showing live/offline connection status |
| **Multi-Tab Sync** | Changes in one browser tab appear instantly in other tabs |

### Performance & Reliability
| Feature | Description |
|---------|-------------|
| **Redis Caching** | Document lists and categories cached for fast retrieval |
| **Cache Invalidation** | Automatic cache updates on CRUD operations |
| **Graceful Fallback** | App continues working even if Redis is unavailable |
| **Socket.io Reconnection** | Automatic reconnection with exponential backoff |

### ⭐ Bonus Features (Implemented)
| Feature | Description |
|---------|-------------|
| **Document Preview** | In-app preview for images, PDFs, and text files with modal viewer |
| **Document Download** | Direct download functionality for all document types |
| **Bulk Upload** | Upload multiple files at once with individual status tracking |
| **Document Sharing** | Generate shareable links with optional expiration and access limits |
| **Advanced Search** | Filter by file type, date range, file size, with sorting options |
| **Document Versioning** | Upload new versions, view history, and restore previous versions |
| **Admin Panel** | Category management (CRUD) for admin users |
| **Unit & Integration Tests** | Jest test suite with 36+ tests for backend |
| **Docker Setup** | Complete docker-compose configuration with Redis |

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js** | JavaScript runtime |
| **Express.js** | Web framework |
| **TypeScript** | Type-safe JavaScript |
| **Prisma ORM** | Database access and migrations |
| **SQLite** | Database (easily switchable to PostgreSQL/MySQL) |
| **Redis** | Caching layer |
| **Socket.io** | Real-time bidirectional communication |
| **AWS SDK v3** | S3 file storage operations |
| **JWT** | Authentication tokens |
| **bcrypt** | Password hashing |
| **Multer** | File upload handling |

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 15** | React framework with App Router |
| **TypeScript** | Type-safe JavaScript |
| **Tailwind CSS** | Utility-first CSS framework |
| **Socket.io Client** | Real-time communication |
| **Axios** | HTTP client |
| **react-hot-toast** | Toast notifications |

---

## 📁 Project Structure

```
xiHawksTest/
├── backend/                      # Express.js Backend API
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   ├── seed.ts              # Seed data (categories)
│   │   └── dev.db               # SQLite database file
│   ├── src/
│   │   ├── config/
│   │   │   └── multer.ts        # File upload configuration
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   ├── document.controller.ts
│   │   │   └── notification.controller.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts          # JWT authentication
│   │   │   ├── errorHandler.ts  # Global error handling
│   │   │   └── requestLogger.ts # Request logging
│   │   ├── routes/
│   │   │   ├── index.ts         # Route aggregator
│   │   │   ├── auth.routes.ts
│   │   │   ├── document.routes.ts
│   │   │   ├── category.routes.ts
│   │   │   └── notification.routes.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts      # Authentication logic
│   │   │   ├── document.service.ts  # Document CRUD + caching
│   │   │   ├── notification.service.ts
│   │   │   ├── redis.service.ts     # Redis operations
│   │   │   ├── s3.service.ts        # AWS S3 operations
│   │   │   └── socket.service.ts    # Socket.io setup
│   │   ├── types/
│   │   │   └── index.ts         # TypeScript interfaces
│   │   ├── utils/
│   │   │   ├── errors.ts        # Custom error classes
│   │   │   └── logger.ts        # Logging utility
│   │   └── index.ts             # Application entry point
│   ├── .env.example             # Environment template
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                     # Next.js Frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx       # Root layout
│   │   │   ├── page.tsx         # Home (redirects to login)
│   │   │   ├── globals.css      # Global styles + animations
│   │   │   ├── login/page.tsx   # Login page
│   │   │   ├── register/page.tsx # Registration page
│   │   │   └── dashboard/page.tsx # Main dashboard
│   │   ├── components/
│   │   │   ├── ui/              # Reusable UI components
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Spinner.tsx
│   │   │   │   └── ErrorBoundary.tsx
│   │   │   ├── documents/       # Document components
│   │   │   │   ├── FileUpload.tsx
│   │   │   │   ├── DocumentList.tsx
│   │   │   │   ├── EditDocumentModal.tsx
│   │   │   │   ├── DeleteConfirmModal.tsx
│   │   │   │   ├── SearchFilter.tsx
│   │   │   │   └── Pagination.tsx
│   │   │   ├── notifications/
│   │   │   │   └── NotificationBell.tsx
│   │   │   └── providers/
│   │   │       └── Providers.tsx # Context providers
│   │   ├── hooks/
│   │   │   ├── useAuth.tsx      # Authentication state
│   │   │   └── useSocket.tsx    # Socket.io connection
│   │   ├── lib/
│   │   │   ├── api.ts           # Axios instance
│   │   │   ├── documents.ts     # Document API calls
│   │   │   ├── notifications.ts # Notification API calls
│   │   │   └── utils.ts         # Utility functions
│   │   └── types/
│   │       └── index.ts         # TypeScript interfaces
│   ├── .env.example             # Environment template
│   ├── package.json
│   └── tailwind.config.ts
│
├── docs/
│   ├── technicalSpecification.md # Project requirements
│   └── api.md                    # Detailed API documentation
│
├── .gitignore
└── README.md                     # This file
```

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

| Requirement | Version | Check Command |
|-------------|---------|---------------|
| **Node.js** | 18.x or higher | `node --version` |
| **npm** | 9.x or higher | `npm --version` |
| **Redis** | 6.x or higher | `redis-cli ping` |
| **Git** | Any recent version | `git --version` |

You will also need:
- **AWS Account** with S3 access (for file storage)
- **S3 Bucket** configured with CORS

---

## 🚀 Installation & Setup

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd xiHawksTest
```

### Step 2: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Open .env and configure your settings (see Environment Variables section)
nano .env  # or use any text editor

# Generate Prisma client and create database
npx prisma db push

# Seed initial data (categories)
npm run db:seed

# Verify database was created
ls prisma/dev.db  # Should show the database file
```

### Step 3: Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Edit if needed (defaults work for local development)
nano .env.local
```

### Step 4: Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Expected output:
```
[INFO] Redis connected successfully
[INFO] Socket.io server initialized
[INFO] 🚀 Server running on http://localhost:5000
[INFO] 📍 Environment: development
[INFO] 🔌 Socket.io ready
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Expected output:
```
▲ Next.js 16.x
- Local: http://localhost:3000
✓ Ready
```

### Step 5: Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api/health

---

## 🔐 Environment Variables

### Backend Environment Variables (backend/.env)

```env
# ===========================================
# SERVER CONFIGURATION
# ===========================================
PORT=5000
NODE_ENV=development

# ===========================================
# DATABASE (Prisma)
# ===========================================
# SQLite (default - no external setup needed)
DATABASE_URL="file:./dev.db"

# PostgreSQL (alternative)
# DATABASE_URL="postgresql://user:password@localhost:5432/docvault"

# ===========================================
# JWT AUTHENTICATION
# ===========================================
# IMPORTANT: Use a strong, random secret in production!
# Generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
JWT_EXPIRES_IN=7d

# ===========================================
# REDIS CACHING
# ===========================================
# Local Redis
REDIS_URL=redis://localhost:6379

# Redis with password
# REDIS_URL=redis://:yourpassword@localhost:6379

# Cloud Redis (Redis Cloud, Upstash, etc.)
# REDIS_URL=redis://default:password@host:port

# ===========================================
# AWS S3 FILE STORAGE
# ===========================================
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name

# ===========================================
# CORS CONFIGURATION
# ===========================================
FRONTEND_URL=http://localhost:3000
```

### Frontend Environment Variables (frontend/.env.local)

```env
# Backend API URL (include /api path)
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Socket.io Server URL (backend URL without /api)
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### Environment Variables Summary

| Variable | Service | Required | Description |
|----------|---------|----------|-------------|
| `PORT` | Backend | No | Server port (default: 5000) |
| `NODE_ENV` | Backend | No | Environment mode |
| `DATABASE_URL` | Backend | Yes | Prisma database connection |
| `JWT_SECRET` | Backend | Yes | Secret for JWT signing |
| `JWT_EXPIRES_IN` | Backend | No | Token expiration (default: 7d) |
| `REDIS_URL` | Backend | Yes | Redis connection string |
| `AWS_ACCESS_KEY_ID` | Backend | Yes | AWS IAM access key |
| `AWS_SECRET_ACCESS_KEY` | Backend | Yes | AWS IAM secret key |
| `AWS_REGION` | Backend | Yes | S3 bucket region |
| `AWS_S3_BUCKET` | Backend | Yes | S3 bucket name |
| `FRONTEND_URL` | Backend | Yes | Frontend URL for CORS |
| `NEXT_PUBLIC_API_URL` | Frontend | Yes | Backend API URL |
| `NEXT_PUBLIC_SOCKET_URL` | Frontend | Yes | Socket.io server URL |

---

## 🗄 Database Setup

### Using SQLite (Default - Recommended for Development)

SQLite requires no external setup. The database file is created automatically.

```bash
cd backend

# Create database and apply schema
npx prisma db push

# Seed initial categories
npm run db:seed

# View database in Prisma Studio (optional)
npx prisma studio
```

### Database Schema

The application uses the following data models:

```prisma
model User {
  id           String         @id @default(uuid())
  email        String         @unique
  passwordHash String
  name         String
  documents    Document[]
  notifications Notification[]
}

model Document {
  id          String   @id @default(uuid())
  userId      String
  name        String
  description String?
  category    String
  s3Key       String
  s3Url       String
  fileSize    Int
  fileType    String
  user        User     @relation(...)
}

model Category {
  id    String @id @default(uuid())
  name  String @unique
  color String
}

model Notification {
  id       String  @id @default(uuid())
  userId   String
  type     String
  title    String
  message  String
  read     Boolean @default(false)
  metadata String?
  user     User    @relation(...)
}
```

### Switching to PostgreSQL

1. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Update `DATABASE_URL` in `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/docvault"
```

3. Run migrations:
```bash
npx prisma db push
npm run db:seed
```

---

## ☁️ AWS S3 Setup

### Step 1: Create an S3 Bucket

1. Log into [AWS Console](https://console.aws.amazon.com/)
2. Navigate to **S3** service
3. Click **Create bucket**
4. Configure:
   - Bucket name: `your-unique-bucket-name` (globally unique)
   - Region: Choose your preferred region (e.g., `us-east-1`)
   - **Uncheck** "Block all public access" (required for signed URLs)
   - Acknowledge the warning
5. Click **Create bucket**

### Step 2: Configure CORS

1. Go to your bucket → **Permissions** tab
2. Scroll to **Cross-origin resource sharing (CORS)**
3. Click **Edit** and paste:

```json
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
        "AllowedOrigins": [
            "http://localhost:3000",
            "https://yourdomain.com"
        ],
        "ExposeHeaders": ["ETag"],
        "MaxAgeSeconds": 3600
    }
]
```

4. Click **Save changes**

### Step 3: Create IAM User

1. Navigate to **IAM** service
2. Go to **Users** → **Create user**
3. User name: `docvault-s3-user`
4. Click **Next**
5. Select **Attach policies directly**
6. Search and select `AmazonS3FullAccess` (or create custom policy below)
7. Click **Create user**

### Step 4: Generate Access Keys

1. Click on the created user
2. Go to **Security credentials** tab
3. Click **Create access key**
4. Select **Application running outside AWS**
5. Click **Create access key**
6. **IMPORTANT**: Copy both keys immediately (shown only once):
   - Access Key ID → `AWS_ACCESS_KEY_ID`
   - Secret Access Key → `AWS_SECRET_ACCESS_KEY`

### Custom IAM Policy (More Secure)

Instead of full S3 access, create a custom policy:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:PutObject",
                "s3:GetObject",
                "s3:DeleteObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::your-bucket-name",
                "arn:aws:s3:::your-bucket-name/*"
            ]
        }
    ]
}
```

---

## 🔴 Redis Setup

### Option 1: Local Installation

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Verify
redis-cli ping  # Should return: PONG
```

**macOS (Homebrew):**
```bash
brew install redis
brew services start redis

# Verify
redis-cli ping
```

**Windows:**
- Download from: https://github.com/microsoftarchive/redis/releases
- Or use Docker (recommended)

### Option 2: Docker

```bash
# Start Redis container
docker run -d --name redis -p 6379:6379 redis:alpine

# Verify
docker exec -it redis redis-cli ping
```

### Option 3: Cloud Redis

**Redis Cloud (Free Tier):**
1. Sign up at https://redis.com/try-free/
2. Create a database
3. Copy the connection URL
4. Update `REDIS_URL` in `.env`

**Upstash (Serverless):**
1. Sign up at https://upstash.com/
2. Create a Redis database
3. Copy the connection URL
4. Update `REDIS_URL` in `.env`

### Redis Fallback Behavior

The application is designed to work even if Redis is unavailable:

- **Redis Available**: Data is cached for fast retrieval
- **Redis Unavailable**: App falls back to database queries
- **Redis Reconnects**: Caching resumes automatically

This ensures the application remains functional during Redis outages.

---

## 🔌 Socket.io Setup

### Backend Configuration

Socket.io is automatically initialized when the backend starts. The configuration is in `backend/src/services/socket.service.ts`:

```typescript
// Socket.io is initialized with:
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// JWT Authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  // Token verification...
});
```

### Frontend Configuration

The frontend connects automatically via the `useSocket` hook:

```typescript
// Connection is established in SocketProvider
const socket = io(SOCKET_URL, {
  auth: { token },  // JWT token for authentication
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});
```

### Connection States

| State | Visual Indicator | Description |
|-------|------------------|-------------|
| Connected | 🟢 Green dot + "Live" | Real-time updates active |
| Disconnected | ⚪ Gray dot + "Offline" | No real-time updates |
| Reconnecting | 🟡 Animated dot | Attempting to reconnect |

### Socket.io Reconnection

The application automatically handles:
- Network disconnections
- Server restarts
- Token expiration (redirects to login)

---

## 🏃 Running the Application

### Development Mode

**Start both servers:**

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

**Access:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health: http://localhost:5000/api/health

### Production Mode

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

### Docker Mode (Recommended)

The application includes a complete Docker setup with Redis:

```bash
# Start all services (backend, frontend, redis)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

**Docker Services:**
- **backend**: Express.js API on port 5000
- **frontend**: Next.js app on port 3000
- **redis**: Redis server on port 6379

**Environment Variables for Docker:**
Create a `.env` file in the root directory:
```env
JWT_SECRET=your-secure-jwt-secret
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-s3-bucket-name
```

### Available Scripts

**Backend:**
| Script | Command | Description |
|--------|---------|-------------|
| `npm run dev` | Development mode with hot reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Run production build |
| `npm run db:push` | Apply schema to database |
| `npm run db:seed` | Seed initial data |
| `npm run db:studio` | Open Prisma Studio |

**Frontend:**
| Script | Command | Description |
|--------|---------|-------------|
| `npm run dev` | Development mode |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

All protected endpoints require the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Endpoints Summary

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/health` | Health check | No |
| `POST` | `/auth/register` | Register new user | No |
| `POST` | `/auth/login` | Login user | No |
| `GET` | `/auth/me` | Get current user | Yes |
| `POST` | `/documents/upload` | Upload document | Yes |
| `GET` | `/documents` | List documents (with advanced filters) | Yes |
| `GET` | `/documents/:id` | Get single document | Yes |
| `PUT` | `/documents/:id` | Update document | Yes |
| `DELETE` | `/documents/:id` | Delete document | Yes |
| `GET` | `/categories` | List categories | Yes |
| `POST` | `/categories` | Create category (Admin) | Yes |
| `PUT` | `/categories/:id` | Update category (Admin) | Yes |
| `DELETE` | `/categories/:id` | Delete category (Admin) | Yes |
| `GET` | `/notifications` | List notifications | Yes |
| `GET` | `/notifications/unread-count` | Get unread count | Yes |
| `PUT` | `/notifications/:id/read` | Mark as read | Yes |
| `PUT` | `/notifications/read-all` | Mark all as read | Yes |
| `POST` | `/share` | Create share link | Yes |
| `GET` | `/share/document/:id` | Get share links for document | Yes |
| `GET` | `/share/access/:token` | Access shared document | No |
| `DELETE` | `/share/:linkId` | Delete share link | Yes |
| `GET` | `/versions/:documentId` | Get version history | Yes |
| `POST` | `/versions/:documentId/upload` | Upload new version | Yes |
| `GET` | `/versions/:documentId/:version` | Get specific version | Yes |
| `POST` | `/versions/:documentId/restore/:version` | Restore version | Yes |

### Example Requests

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

**Get Documents:**
```bash
curl http://localhost:5000/api/documents \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Upload Document:**
```bash
curl -X POST http://localhost:5000/api/documents/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@/path/to/document.pdf" \
  -F "name=My Document" \
  -F "category=Reports" \
  -F "description=Optional description"
```

For complete API documentation with request/response examples, see [docs/api.md](./docs/api.md).

---

## 🔌 Socket.io Events

### Connection

```javascript
const socket = io('http://localhost:5000', {
  auth: { token: 'your-jwt-token' }
});
```

### Server → Client Events

| Event | Description | Payload |
|-------|-------------|---------|
| `document:uploaded` | New document uploaded | `{ document, message }` |
| `document:updated` | Document was updated | `{ document, message }` |
| `document:deleted` | Document was deleted | `{ documentId, message }` |
| `notification:new` | New notification created | `{ notification }` |
| `user:online` | User came online | `{ userId }` |
| `user:offline` | User went offline | `{ userId }` |

### Event Payload Examples

**document:uploaded:**
```json
{
  "document": {
    "id": "uuid",
    "name": "Report.pdf",
    "category": "Reports",
    "fileSize": 1024000,
    "fileType": "application/pdf",
    "createdAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "New document uploaded"
}
```

**notification:new:**
```json
{
  "notification": {
    "id": "uuid",
    "type": "document_uploaded",
    "title": "Document Uploaded",
    "message": "\"Report.pdf\" has been uploaded successfully.",
    "read": false,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## 🧪 Testing

### Unit & Integration Tests

The backend includes a comprehensive test suite using Jest:

```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# View test coverage
npm test -- --coverage
```

**Test Coverage:**
- Authentication (password hashing, JWT tokens, validation)
- Error handling (custom error classes)
- Utility functions (UUID generation, file size formatting)
- API endpoint responses

### Manual Testing Checklist

**Authentication:**
- [ ] Register new user with valid data
- [ ] Register with duplicate email (should fail)
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (should fail)
- [ ] Access protected route without token (should fail)

**Admin Panel (Category Management):**

To test admin features, you need to make your user an admin:

1. **Open Prisma Studio:**
   ```bash
   cd backend
   npx prisma studio
   ```
   This opens a database GUI at http://localhost:5555

2. **Make yourself an admin:**
   - Click on the **User** table
   - Find your user by email
   - Click the **role** field (currently `user`)
   - Change it to `admin`
   - Click **Save 1 change**

3. **Refresh your session:**
   - **Log out** from the app (important!)
   - **Log back in** to get a new JWT token with admin role

4. **Access Admin Panel:**
   - Navigate to http://localhost:3000/admin/categories
   - Or add a link in the dashboard header (for admin users)

### API Testing with cURL

```bash
# Health check
curl http://localhost:5000/api/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"Test123!"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!"}'

# Get documents (replace TOKEN)
curl http://localhost:5000/api/documents \
  -H "Authorization: Bearer TOKEN"
```

---

## 🔧 Troubleshooting

### Common Issues and Solutions

#### "Cannot connect to Redis"
```
Error: Redis connection failed
```
**Solutions:**
1. Check if Redis is running: `redis-cli ping`
2. Verify `REDIS_URL` in `.env`
3. The app will work without Redis (fallback to database)

#### "CORS Error"
```
Access to fetch has been blocked by CORS policy
```
**Solutions:**
1. Verify `FRONTEND_URL` in backend `.env`
2. Check S3 CORS configuration
3. Ensure frontend URL matches exactly (including port)

#### "Invalid Token" or "Token Expired"
```
Error: Invalid token / Token expired
```
**Solutions:**
1. Clear browser localStorage
2. Login again to get new token
3. Check `JWT_SECRET` is consistent
4. Verify token is being sent in Authorization header

#### "S3 Access Denied"
```
Error: AccessDenied
```
**Solutions:**
1. Verify AWS credentials in `.env`
2. Check S3 bucket permissions
3. Ensure IAM user has S3 access
4. Verify bucket CORS configuration

#### "Socket.io Not Connecting"
```
Socket connection error
```
**Solutions:**
1. Verify backend is running
2. Check `NEXT_PUBLIC_SOCKET_URL` in frontend `.env.local`
3. Ensure token is valid
4. Check browser console for errors

#### "File Upload Failed"
```
Error: File too large / Invalid file type
```
**Solutions:**
1. Maximum file size is 10MB
2. Allowed types: jpeg, jpg, png, gif, webp, pdf, txt, doc, docx
3. Check S3 bucket exists and is accessible

#### "Database Connection Error"
```
Error: Cannot connect to database
```
**Solutions:**
1. Run `npx prisma db push` to create database
2. Check `DATABASE_URL` in `.env`
3. For SQLite, ensure `prisma/` directory exists
4. Try deleting `prisma/dev.db` and re-running setup

### Getting Help

1. Check the browser developer console for errors
2. Check backend terminal for server-side errors
3. Review the logs in backend terminal
4. Ensure all environment variables are set correctly

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                           CLIENT                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    Next.js Frontend                        │  │
│  │  • React Components    • Tailwind CSS    • TypeScript     │  │
│  │  • Socket.io Client    • Axios           • react-hot-toast│  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                               │
                    HTTP/REST + WebSocket
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                           SERVER                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                   Express.js Backend                       │  │
│  │  • REST API           • JWT Auth         • TypeScript     │  │
│  │  • Socket.io Server   • Multer           • Error Handling │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
            │                    │                    │
            ▼                    ▼                    ▼
     ┌───────────┐        ┌───────────┐        ┌───────────┐
     │  SQLite   │        │   Redis   │        │  AWS S3   │
     │ (Prisma)  │        │  (Cache)  │        │ (Storage) │
     └───────────┘        └───────────┘        └───────────┘
```

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

Built as part of a technical assessment demonstrating full-stack development skills with real-time features.

---

**DocVault** - Modern Document Management with Real-Time Sync 🚀
