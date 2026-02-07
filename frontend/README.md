# DocVault Frontend

Next.js frontend application for the DocVault document management system.

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Real-Time**: Socket.io Client
- **HTTP Client**: Axios
- **Toast Notifications**: react-hot-toast
- **Class Utilities**: clsx, tailwind-merge

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page (redirects to login)
│   │   ├── globals.css        # Global styles
│   │   ├── login/
│   │   │   └── page.tsx       # Login page
│   │   ├── register/
│   │   │   └── page.tsx       # Registration page
│   │   └── dashboard/
│   │       └── page.tsx       # Main dashboard
│   │
│   ├── components/
│   │   ├── ui/                # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Spinner.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   ├── documents/         # Document-related components
│   │   │   ├── FileUpload.tsx
│   │   │   ├── DocumentList.tsx
│   │   │   ├── EditDocumentModal.tsx
│   │   │   ├── DeleteConfirmModal.tsx
│   │   │   ├── SearchFilter.tsx
│   │   │   └── Pagination.tsx
│   │   ├── notifications/
│   │   │   └── NotificationBell.tsx
│   │   └── providers/
│   │       └── Providers.tsx   # Context providers
│   │
│   ├── hooks/
│   │   ├── useAuth.tsx        # Authentication hook & context
│   │   └── useSocket.tsx      # Socket.io hook & context
│   │
│   ├── lib/
│   │   ├── api.ts             # Axios instance
│   │   ├── documents.ts       # Document API functions
│   │   ├── notifications.ts   # Notification API functions
│   │   └── utils.ts           # Utility functions
│   │
│   └── types/
│       └── index.ts           # TypeScript interfaces
│
├── public/                     # Static assets
├── .env.example
├── .env.local                  # Local environment
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Backend server running (see [Backend README](../backend/README.md))

### Installation

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` if your backend is running on a different URL.

3. **Start development server**
   ```bash
   npm run dev
   ```

   The app will start at `http://localhost:3000`

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## ⚙️ Environment Variables

Create a `.env.local` file in the frontend directory:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Socket.io Server URL
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### Variable Descriptions

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL |
| `NEXT_PUBLIC_SOCKET_URL` | Yes | Socket.io server URL |

> **Note**: Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.

## 🎨 Features

### Pages

| Route | Description | Auth Required |
|-------|-------------|---------------|
| `/` | Home (redirects to login) | No |
| `/login` | User login | No |
| `/register` | User registration | No |
| `/dashboard` | Main dashboard | Yes |

### Components

#### UI Components
- **Button** - Customizable button with loading state
- **Input** - Form input with error handling
- **Spinner** - Loading spinner (inline and page)
- **ErrorBoundary** - React error boundary

#### Document Components
- **FileUpload** - Drag & drop file upload with progress
- **DocumentList** - Document grid with actions
- **EditDocumentModal** - Edit document metadata
- **DeleteConfirmModal** - Confirm deletion
- **SearchFilter** - Search and category filter
- **Pagination** - Page navigation

#### Other Components
- **NotificationBell** - Real-time notification dropdown
- **Providers** - Context providers wrapper

### Hooks

#### `useAuth()`
```typescript
const { 
  user,           // Current user or null
  token,          // JWT token or null
  isAuthenticated,// Boolean
  isLoading,      // Boolean
  login,          // (email, password) => Promise
  register,       // (name, email, password) => Promise
  logout          // () => void
} = useAuth();
```

#### `useSocket()`
```typescript
const {
  socket,       // Socket.io instance or null
  isConnected,  // Boolean
  onlineUsers   // string[] of user IDs
} = useSocket();
```

#### `useSocketEvent()`
```typescript
// Listen to specific socket events
useSocketEvent<{ document: Document }>('document:uploaded', (data) => {
  console.log('New document:', data.document);
});
```

## 🎨 Styling

### Tailwind CSS Configuration

Custom theme colors and animations are defined in `tailwind.config.ts` and `globals.css`.

### CSS Animations Available

```css
.animate-fade-in      /* Fade in from bottom */
.animate-slide-in     /* Slide in from left */
.animate-scale-in     /* Scale in */
.animate-slide-up     /* Slide up (for modals) */
.animate-bounce-in    /* Bounce effect */
.animate-shimmer      /* Loading shimmer */
.animate-pulse-glow   /* Pulse glow effect */
.card-hover           /* Card hover lift effect */
.btn-press            /* Button press effect */
.glass                /* Glassmorphism effect */
.gradient-text        /* Gradient text */
```

### Staggered Animations

```html
<div className="animate-fade-in stagger-1">Item 1</div>
<div className="animate-fade-in stagger-2">Item 2</div>
<div className="animate-fade-in stagger-3">Item 3</div>
```

## 🔌 Real-Time Features

### Socket.io Connection

The socket connects automatically when a user is authenticated:

```typescript
// Automatic connection via SocketProvider
// No manual setup required

// Listen for events in components:
useSocketEvent('document:uploaded', (data) => {
  // Handle new document
});
```

### Real-Time Events

| Event | Description |
|-------|-------------|
| `document:uploaded` | New document was uploaded |
| `document:updated` | Document was updated |
| `document:deleted` | Document was deleted |
| `notification:new` | New notification received |
| `user:online` | User came online |
| `user:offline` | User went offline |

## 🧪 Development

### Useful Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript check
```

### Browser DevTools

- **Network Tab**: Monitor API calls
- **Application Tab**: View localStorage (JWT token)
- **Console**: View Socket.io connection logs

### Testing Real-Time Features

1. Open the app in two browser tabs
2. Login with the same user in both
3. Perform actions in one tab
4. Verify updates appear in the other tab

## 🐛 Troubleshooting

### "Failed to fetch" errors
- Check if backend is running
- Verify `NEXT_PUBLIC_API_URL` in `.env.local`
- Check browser console for CORS errors

### Socket.io not connecting
- Verify `NEXT_PUBLIC_SOCKET_URL` is correct
- Check if backend Socket.io is initialized
- Look for connection errors in console

### Authentication issues
- Clear localStorage and try again
- Check if JWT token is being sent in headers
- Verify backend JWT_SECRET matches

### Styles not loading
- Run `npm run dev` again
- Clear `.next` folder and rebuild
- Check for Tailwind CSS errors in console

## 📱 Responsive Breakpoints

| Breakpoint | Width | Description |
|------------|-------|-------------|
| `sm` | 640px | Small devices |
| `md` | 768px | Tablets |
| `lg` | 1024px | Laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large screens |

## 📝 Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm start            # Start production
npm run lint         # Run linter
```

## 📄 License

MIT License
