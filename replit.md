# Dayflow HRMS

## Overview

Dayflow is a full-stack Human Resource Management System (HRMS) web application designed for managing employees, attendance, leave requests, and payroll. The application features a modern SaaS-style dashboard with role-based access control for employees, HR, and admin users.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React.js with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state management
- **Styling**: Tailwind CSS with custom design system (Indigo/Blue primary, Emerald secondary)
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Animations**: Framer Motion for page transitions and interactions
- **File Uploads**: Uppy with AWS S3 presigned URL support

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **API Design**: REST APIs with typed route definitions in `shared/routes.ts`
- **Session Management**: Express-session with PostgreSQL session store (connect-pg-simple)
- **Authentication**: Passport.js with local strategy (username/password)
- **Build System**: Vite for frontend, esbuild for server bundling

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` - defines users, employee profiles, attendance, leave requests, and payroll tables
- **Migrations**: Drizzle Kit with `drizzle-kit push` command
- **Object Storage**: Google Cloud Storage integration via Replit sidecar for file uploads (profile photos, documents)

### Authentication & Authorization
- **Session-based auth**: Cookie-based sessions stored in PostgreSQL
- **Role-based access**: Three roles - employee, hr, admin
- **Protected routes**: Frontend routes wrapped with authentication checks

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/   # UI components including shadcn/ui
│       ├── hooks/        # Custom React hooks for API calls
│       ├── pages/        # Page components (dashboard, employees, attendance, leaves, payroll)
│       └── lib/          # Utilities and query client
├── server/           # Express backend
│   ├── routes.ts     # API route handlers
│   ├── storage.ts    # Database storage layer
│   └── replit_integrations/  # Object storage integration
├── shared/           # Shared types and schemas
│   ├── schema.ts     # Drizzle database schema
│   └── routes.ts     # API route type definitions
└── migrations/       # Database migrations
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### File Storage
- **Google Cloud Storage**: Object storage via Replit sidecar at `http://127.0.0.1:1106`
- **Presigned URLs**: Two-step upload flow for secure file handling

### Authentication
- **Passport.js**: Authentication middleware
- **connect-pg-simple**: PostgreSQL session store

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption (defaults to "repl_secret" in development)