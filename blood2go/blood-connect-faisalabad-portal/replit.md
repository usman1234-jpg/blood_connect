# Blood Connect Faisalabad - Donor Management System

## Overview

Blood Connect Faisalabad is a full-stack web application for managing blood donor information. The system enables administrators to register donors, track donation history, search for available donors by blood type and location, and manage user access. It's built with a React frontend and Express backend, using SQLite for local data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tools**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- React Router for client-side routing and navigation
- TanStack Query (React Query) for server state management and data fetching

**UI Component System**
- Shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theming (light/dark mode support via HSL color scheme)
- Component aliases configured for clean imports (`@/components`, `@/lib`, etc.)

**State Management**
- Custom AuthContext for authentication state and user session management
- React Query for remote data caching and synchronization
- Local component state with React hooks for form handling and UI interactions

**Key Frontend Features**
- Protected routes requiring authentication
- Dashboard with statistics and charts (using Recharts)
- Donor CRUD operations with form validation
- Advanced search and filtering by blood type, location, university, availability
- Mass entry mode for bulk donor registration
- CSV export functionality
- Admin panel for user management

### Backend Architecture

**Server Framework**
- Express.js server with TypeScript
- Custom Vite middleware for development mode with HMR
- Static file serving for production builds

**API Design**
- RESTful API endpoints under `/api` prefix
- JSON request/response format
- Basic token-based authentication middleware (simplified for development)
- Request logging with timing metrics

**Error Handling**
- Centralized error handling middleware
- Proper HTTP status codes (400 for validation, 409 for conflicts, 500 for server errors)
- Error logging for debugging without crashing the server

### Data Storage

**Database**
- SQLite via better-sqlite3 for embedded, file-based data storage
- Database file: `database.sqlite` in project root
- Direct SQL queries using prepared statements (no ORM overhead)

**Schema Design**
- **Users table**: Authentication and role-based access control (admin, user, main_admin)
- **Donors table**: Comprehensive donor information including contact, blood type, university affiliation, donation history, and residency status
- Indexed columns for optimized queries (name, university, blood_type, username, email)
- Timestamps for created_at and updated_at tracking

**Data Access Layer**
- Storage module (`server/storage.ts`) encapsulates database operations
- Prepared statements for SQL injection prevention
- Password hashing with bcrypt (10 salt rounds)

### Authentication & Authorization

**Authentication Flow**
- Username/password-based login
- Passwords hashed with bcrypt before storage
- Simple token-based session management (stored in localStorage on client)
- Protected routes check authentication status before rendering

**Authorization Levels**
- Three roles: `user`, `admin`, `main_admin`
- Role-based UI rendering (admin features hidden from regular users)
- Main admin has full system access including user management
- Edit permissions controlled via `canEdit()` method in auth context

**Security Considerations**
- Current implementation uses basic authentication suitable for internal tools
- Production deployment should implement JWT tokens or session-based auth
- HTTPS required for production to secure credentials in transit

### External Dependencies

**Third-Party NPM Packages**
- **@radix-ui/***: Accessible, unstyled UI primitives for building custom components
- **@tanstack/react-query**: Server state management and caching
- **better-sqlite3**: Synchronous SQLite database interface
- **bcrypt**: Password hashing and verification
- **react-router-dom**: Client-side routing
- **recharts**: Chart visualization library
- **tailwindcss**: Utility-first CSS framework
- **vite**: Frontend build tool and dev server
- **tsx**: TypeScript execution for Node.js

**Development Tools**
- **drizzle-kit**: Database schema management (configured but using raw SQL currently)
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling
- **esbuild**: Server-side bundling for production

**UI Component Dependencies**
- Multiple Radix UI primitives for dialogs, dropdowns, forms, tooltips, etc.
- class-variance-authority and clsx for conditional styling
- lucide-react for iconography

### Build & Deployment

**Development Mode**
- Vite dev server with HMR on port 5173
- Express API server integrated with Vite middleware
- TypeScript compilation with `tsx` for server code
- Hot reload for both client and server changes

**Production Build**
- Client bundle built to `dist/public` via Vite
- Server code bundled with esbuild to `dist/index.js`
- Static files served from Express in production
- Single-command build: `npm run build`

**Configuration**
- TypeScript with strict mode and ESNext module resolution
- Path aliases for cleaner imports
- Monorepo-style structure with shared types directory
- Environment-based configuration (NODE_ENV)