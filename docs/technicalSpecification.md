DEVELOPER TECHNICAL ASSESSMENT TASK
Project Name: Document Management System with Real-Time Features
Duration: 3-4 Days (72-96 hours from task assignment)
Tech Stack: Next.js, Express.js, TypeScript, Tailwind CSS, AWS S3, Redis,
Socket.io
TASK OVERVIEW
You are required to build a complete Document Management System (DMS) with real-time
capabilities that allows users to upload, manage, and organize documents. The system should
include user authentication, file upload to AWS S3, document categorization, real-time
notifications, live document updates, and a modern, responsive UI built with Next.js and
Tailwind CSS.
CORE REQUIREMENTS
1. BACKEND (Express.js + TypeScript)
1.1 Authentication System
• Implement JWT-based authentication
• User registration endpoint: POST /api/auth/register
• User login endpoint: POST /api/auth/login
• Protected routes middleware
• Password hashing using bcrypt
•  Token refresh mechanism (optional bonus)



1.2 Document Management APIs

POST /api/documents/upload
• Accept multipart/form-data
• Upload file to AWS S3
• Store document metadata in database
• Cache document metadata in Redis
• Emit real-time notification via Socket.io
• Return document ID and S3 URL
• File size limit: 10MB
• Supported formats: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG
GET /api/documents
• List all documents for authenticated user
• Support pagination (page, limit query params)•
• Support filtering by category
• Support search by document name
• Use Redis caching for frequently accessed data
• Cache TTL: 5 minutes

GET /api/documents/:id
• Get single document details
• Check Redis cache first, then database
• Return document metadata and S3 URL
• Verify document belongs to authenticated user
• Cache individual document for 10 minutes

PUT /api/documents/:id
• Update document metadata (name, category, description)
• Do NOT allow updating the file itself
• Verify ownership before update
• Invalidate Redis cache for this document
• Emit real-time update event via Socket.io

DELETE /api/documents/:id
• Delete document from S3
• Remove document record from database
• Remove from Redis cache
• Verify ownership before deletion
• Emit real-time deletion event via Socket.io1.3 Category Management APIs

GET /api/categories
• List all available categories
• Cache categories in Redis (TTL: 1 hour)
• Return: { categories: [{ id, name, color }] }

POST /api/categories (Admin only - optional bonus)
• Create new category
• Admin authentication required
• Invalidate categories cache
• Emit real-time category update event

1.4 Redis Integration

Caching Strategy:
• Cache document lists with user-specific keys
• Cache individual documents
• Cache categories
• Cache user session data
• Implement cache invalidation on updates/deletes
• Use appropriate TTL values for different data types
• Handle Redis connection failures gracefully (fallback to database)

Redis Operations Required:
• SET / GET for caching
• SETEX for TTL-based caching
• DEL for cache invalidation
• EXISTS for cache checking
• KEYS or SCAN for pattern-based cache clearing (optional)

Session Management:
• Store active user sessions in Redis
• Track online users
• Session expiry handling

1.5 Socket.io Integration
Connection Management:
• Authenticate Socket.io connections using JWT
• Handle connection/disconnection events
• Track online users
• Store user socket IDs in Redis
Server Emits:
• document:uploaded - When a document is uploaded
• document:updated - When a document is updated
• document:deleted - When a document is deleted
• notification:new - New notification for user
• user:online - User comes online
• user:offline - User goes offlineClient Listens:
• document:uploaded - Receive upload notifications
• document:updated - Receive update notifications
• document:deleted - Receive deletion notifications
• notification:new - Receive new notifications
• connection:status - Connection status updates

Implementation Requirements:
• Namespace for authenticated users
• Room-based messaging (user-specific rooms)
• Broadcast document updates to all connected clients
• Handle reconnection scenarios
• Error handling for socket events1.6 Database Schema
Create tables for:
users
• id (primary key)
• email (unique)
• password_hash
• name
• created_at
• updated_at

documents
• id (primary key)
• user_id (foreign key)
• name
• description
• category
• s3_key
• s3_url
• file_size
• file_type
• created_at
• updated_at

categories (optional)
• id (primary key)
• name
• color
• created_at

notifications (for real-time notifications)
• id (primary key)
• user_id (foreign key)
• type
• title
• message
• read (boolean)
• created_at

1.7 AWS S3 Integration
• Configure AWS S3 client
• Upload files to S3 bucket
• Generate unique S3 keys (use UUID or timestamp-based paths)
• Delete files from S3 when document is deleted
• Handle S3 errors gracefully
• Return public URLs for uploaded files
• Implement retry logic for failed uploads

1.8 Error Handling

• Implement proper error handling middleware
• Return consistent error response format
• Handle file upload errors
• Handle S3 upload failures
• Handle Redis connection failures (graceful fallback)
• Handle Socket.io connection errors
• Validate file types and sizes

1.9 Code Quality

• Use TypeScript with proper types
• Follow RESTful API conventions
• Add input validation
• Use environment variables for configuration
• Add proper logging
• Write clean, readable, and maintainable code
• Implement proper error boundaries
• Add request/response logging2. FRONTEND (Next.js + TypeScript + Tailwind CSS)

2.1 Authentication Pages

Login Page (/login)
• Email and password fields
• Form validation
• Error message display
• Redirect to dashboard on success
• Responsive design with Tailwind CSS
• Modern, clean UI
• Loading states
Register Page (/register)
• Name, email, password, confirm password fields
• Form validation
• Password strength indicator (optional bonus)
• Error message display
• Redirect to login on success
• Responsive design
• Loading states
2.2 Dashboard Page (/dashboard) - Protected Route
Header Section:
• User name display
• Online/offline status indicator (real-time)
• Notification bell with unread count (real-time)
• Logout button
Document Upload Section:
• Drag-and-drop file upload area
• File input button
• Show upload progress (real-time via Socket.io)
• Display upload success/error messages
• Category selection dropdown
• Document name and description fields
• Modern, intuitive UI
• Real-time upload status updates
Documents List Section:
• Display documents in a grid or table layout
• Show: document name, category, upload date, file size, file type
• Search bar to filter documents
• Category filter dropdown
• Pagination controls
• Empty state when no documents
• Loading states
• Responsive design (mobile-friendly)
• Real-time updates: Documents list should update automatically via Socket.ioDocument Actions:
• View document (open in new tab)
• Edit document metadata (modal or inline)
• Delete document (with confirmation)
• Download document (optional bonus)
• Real-time action feedback
Real-Time Features:
• Socket.io client integration
• Connect to Socket.io server on page load
• Listen for real-time events
• Update UI automatically on events
• Show connection status
• Handle reconnection scenarios
• Display real-time notifications toast

2.3 Notifications Component
• Real-time notification display
• Notification dropdown/modal
• Mark as read functionality
• Notification sound (optional)
• Notification badge with count
• Auto-dismiss after 5 seconds
• Notification history

2.4 UI/UX Requirements

• Use Tailwind CSS for all styling
• Responsive design (mobile, tablet, desktop)
• Loading states for async operations
• Error message display
• Success notifications/toasts
• Modern, professional design
• Smooth transitions and animations
• Accessible forms and buttons
• Proper color scheme and typography
• Real-time indicators (online status, live updates)
• Skeleton loaders for better UX

2.5 State Management
• Use React hooks (useState, useEffect, useContext)
• Implement proper loading states
• Handle API errors gracefully
• Store JWT token in localStorage or httpOnly cookies
• Implement token refresh if expired
• Socket.io state management
• Real-time data synchronization

3. AWS S3 SETUP
• Create an S3 bucket (or use existing)
• Configure CORS settings for your frontend domain
• Set up IAM user with S3 read/write permissions
• Use environment variables for AWS credentials
• DO NOT commit AWS credentials to git
• Provide instructions for S3 setup in README

4. DATABASE
• Use PostgreSQL, MySQL, or SQLite (your choice)
• Use an ORM (Prisma, Drizzle, TypeORM, or Sequelize)
• Create migration files
• Seed initial categories (if using categories table)
• Provide database setup instructions in README


5. REDIS SETUP
• Install and configure Redis server
• Use Redis for caching and session management
• Handle Redis connection failures gracefully
• Use environment variables for Redis configuration
• Provide Redis setup instructions in README
• DO NOT commit Redis credentials to git

DELIVERABLES

1. Source Code
• Complete backend code (Express.js + TypeScript)
• Complete frontend code (Next.js + TypeScript)
• Database schema and migrations
• Environment variable examples (.env.example files)
• Socket.io server implementation
• Socket.io client implementation
• Redis integration code

2. Documentation
README.md with:
• Project overview
• Project setup instructions
• Environment variables list (all services)
• Database setup instructions
• AWS S3 setup instructions
• Redis setup instructions
• Socket.io setup instructions
• How to run the application
• API endpoints documentation
• Socket.io events documentation
• Troubleshooting guide

3. Testing Instructions
• How to test authentication
• How to test file upload
• How to test document management
• How to test Redis caching
• How to test Socket.io real-time features
• How to test with multiple clients
• Test credentials (if applicable)

EVALUATION CRITERIA

Functionality:(35%) All required features implemented and working, authentication works correctly, file upload to S3 works, CRUD operations work correctly,Redis caching works, Socket.io real-time features work, proper error handling
Code Quality: (30%) Clean, readable, and maintainable code, proper TypeScript usage,proper error handling, code organization and structure, following best practices
Real-Time (20%): Socket.io properly integrated, real-time events work correctly,connection management is robust, reconnection handling works,Redis caching improves performance
UI/UX (10%): Modern, professional design, responsive layout, good user experience, proper loading and error states, smooth interactions
Documentation(5%): Clear README, setup instructions, API documentation, Socket.io documentation, code comments where necessary

BONUS POINTS (OPTIONAL)
1. Document preview (PDF viewer, image preview)
2. Document download functionality
3. Bulk document upload
4. Document sharing (generate shareable links)
5. Advanced search with filters
6. Document versioning
7. Admin panel for category management
8. Unit tests or integration tests
9. Docker setup (including Redis)
10. Deployment instructionsTECHNICAL SPECIFICATIONS

BACKEND
• Node.js 18+ or 20+
• Express.js 4.x
• TypeScript 5.x
• AWS SDK v3 (@aws-sdk/client-s3)
• JWT for authentication
• bcrypt for password hashing
• Multer for file upload handling
• Socket.io for real-time communication
• Redis (ioredis or redis) for caching

FRONTEND
• Next.js 14+ (App Router preferred, Pages Router acceptable)
• TypeScript 5.x
• Tailwind CSS 3.x
• Socket.io-client for real-time features 
• Axios or Fetch API for HTTP requests
• React Hook Form (optional but recommended)
• Date formatting library (date-fns or dayjs)
• Toast notification library (react-hot-toast, sonner, etc.)

DATABASE & INFRASTRUCTURE
• PostgreSQL, MySQL, or SQLite
• ORM of your choice
• Migration support
• Redis server (local or cloud)
• AWS S3 bucket

SUBMISSION GUIDELINES

11. Create a GitHub repository (private or public)
12. Push all code to the repository
13. Include a comprehensive README.md
14. Add .env.example files for both backend and frontend
15. Ensure the code is runnable and well-documented
16. Include setup instructions for all services
17. Share the repository link via email

IMPORTANT NOTES
• Do NOT include actual AWS credentials or sensitive data
• Do NOT include node_modules in the repository
• Include .gitignore file
• Code should be production-ready (no placeholder code)
• All features must be fully functional
• Test your application thoroughly before submission
• Test real-time features with multiple browser tabs/windows
• Ensure Redis fallback works when Redis is unavailable
• Ensure Socket.io reconnection works properly

SUGGESTED TIMELINE
Day 1: Set up project structure, implement authentication (backend + frontend),
set up database and ORM, set up Redis connection, implement basic
Redis caching, create basic UI
Day 2: Implement file upload to S3, complete CRUD operations, implement Redis
caching for all endpoints, set up Socket.io server, implement basic
Socket.io events, create document listing UI
Day 3: Implement Socket.io client on frontend, add real-time document updates,
implement real-time notifications, polish UI/UX, add error handling for all
services, test real-time features with multiple clients
Day 4: Complete testing (including real-time scenarios), write comprehensive
documentation, add Redis fallback mechanisms, optimize caching
strategies, bug fixes and refinements, final testing and verification
