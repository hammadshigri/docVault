# DocVault Backend

Express.js backend API for the DocVault document management system.

## 🛠 Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite (via Prisma ORM)
- **Caching**: Redis
- **File Storage**: AWS S3
- **Real-Time**: Socket.io
- **Authentication**: JWT + bcrypt

## 📁 Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma       # Database schema
│   ├── seed.ts             # Seed data
│   └── dev.db              # SQLite database file
├── src/
│   ├── config/
│   │   └── multer.ts       # File upload configuration
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── document.controller.ts
│   │   └── notification.controller.ts
│   ├── middleware/
│   │   ├── auth.ts         # JWT authentication
│   │   ├── errorHandler.ts # Error handling
│   │   └── requestLogger.ts
│   ├── routes/
│   │   ├── index.ts        # Route aggregator
│   │   ├── auth.routes.ts
│   │   ├── document.routes.ts
│   │   ├── category.routes.ts
│   │   └── notification.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── document.service.ts
│   │   ├── notification.service.ts
│   │   ├── redis.service.ts
│   │   ├── s3.service.ts
│   │   └── socket.service.ts
│   ├── types/
│   │   └── index.ts        # TypeScript interfaces
│   ├── utils/
│   │   ├── errors.ts       # Custom error classes
│   │   └── logger.ts       # Logging utility
│   └── index.ts            # Entry point
├── .env.example
├── package.json
└── tsconfig.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Redis server (local or cloud)
- AWS account with S3 bucket configured

### Installation

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration (see [Environment Variables](#environment-variables) below).

3. **Setup database**
   ```bash
   # Generate Prisma client and create database
   npx prisma db push
   
   # Seed initial data (categories)
   npm run db:seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

   The server will start at `http://localhost:5000`

### Production Build

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

## ⚙️ Environment Variables

Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database (SQLite)
DATABASE_URL="file:./dev.db"

# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Redis Configuration
REDIS_URL=redis://localhost:6379

# AWS S3 Configuration
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### Variable Descriptions

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 5000) |
| `NODE_ENV` | No | Environment: development, production |
| `DATABASE_URL` | Yes | Prisma database connection string |
| `JWT_SECRET` | Yes | Secret key for JWT signing (use strong random string) |
| `JWT_EXPIRES_IN` | No | Token expiration (default: 7d) |
| `REDIS_URL` | Yes | Redis connection URL |
| `AWS_ACCESS_KEY_ID` | Yes | AWS IAM user access key |
| `AWS_SECRET_ACCESS_KEY` | Yes | AWS IAM user secret key |
| `AWS_REGION` | Yes | AWS region for S3 bucket |
| `AWS_S3_BUCKET` | Yes | S3 bucket name |
| `FRONTEND_URL` | Yes | Frontend URL for CORS |

## 🗄️ Database Setup

### Using SQLite (Default)

SQLite is configured by default and requires no additional setup:

```bash
# Create database and run migrations
npx prisma db push

# Seed categories
npm run db:seed

# View database in Prisma Studio
npx prisma studio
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
   ```

## 🔴 Redis Setup

### Local Installation (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

### Using Docker
```bash
docker run -d --name redis -p 6379:6379 redis:alpine
```

### Cloud Redis
- **Redis Cloud**: https://redis.com/try-free/
- **AWS ElastiCache**: https://aws.amazon.com/elasticache/
- **Upstash**: https://upstash.com/

### Verify Redis Connection
```bash
redis-cli ping
# Should return: PONG
```

## ☁️ AWS S3 Setup

### 1. Create S3 Bucket

1. Go to AWS S3 Console
2. Create bucket with a unique name
3. Choose your region
4. Uncheck "Block all public access" (for signed URLs to work)
5. Create bucket

### 2. Configure CORS

In bucket settings → Permissions → CORS:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
    "ExposeHeaders": ["ETag"]
  }
]
```

### 3. Create IAM User

1. Go to IAM Console → Users → Create User
2. Attach policy `AmazonS3FullAccess` (or create custom policy)
3. Create access keys
4. Copy Access Key ID and Secret Access Key to `.env`

### Custom IAM Policy (Recommended)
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

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload document |
| GET | `/api/documents` | List documents |
| GET | `/api/documents/:id` | Get single document |
| PUT | `/api/documents/:id` | Update document |
| DELETE | `/api/documents/:id` | Delete document |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List categories |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | List notifications |
| GET | `/api/notifications/unread-count` | Get unread count |
| PUT | `/api/notifications/:id/read` | Mark as read |
| PUT | `/api/notifications/read-all` | Mark all read |

### Health Check
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health status |

## 🔌 Socket.io Events

### Server Emitted Events

```typescript
// Document events
socket.emit('document:uploaded', { document, message });
socket.emit('document:updated', { document, message });
socket.emit('document:deleted', { documentId, message });

// Notification events
socket.emit('notification:new', { notification });

// User status events
socket.emit('user:online', { userId });
socket.emit('user:offline', { userId });
```

### Connection Authentication

Socket.io connections require JWT authentication:

```typescript
const socket = io('http://localhost:5000', {
  auth: { token: 'your-jwt-token' }
});
```

## 🧪 Testing

### Test API with cURL

```bash
# Health check
curl http://localhost:5000/api/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Password123!"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123!"}'

# Get documents (with token)
curl http://localhost:5000/api/documents \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🐛 Troubleshooting

### Redis Connection Failed
- Check if Redis is running: `redis-cli ping`
- Verify REDIS_URL in .env
- App will fallback to database queries if Redis is unavailable

### S3 Upload Failed
- Verify AWS credentials in .env
- Check S3 bucket permissions and CORS
- Ensure bucket exists in specified region

### JWT Token Invalid
- Check JWT_SECRET is set in .env
- Verify token hasn't expired
- Ensure Authorization header format: `Bearer <token>`

### Database Errors
- Run `npx prisma db push` to sync schema
- Check DATABASE_URL in .env
- For fresh start: delete `prisma/dev.db` and re-run migrations

## 📝 Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm start            # Start production server
npm run db:push      # Push schema to database
npm run db:seed      # Seed initial data
npm run db:studio    # Open Prisma Studio
```

## 📄 License

MIT License
