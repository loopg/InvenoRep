# Inveno Dashboard

## Overview

This is a full-stack web application for managing warehouse operations with AI-powered automation. The system handles labor task assignments, dock scheduling, order wave creation, and worker management through an intelligent AI agent that can optimize workflows based on configurable rules. Built with a modern React frontend and Express backend, it provides real-time dashboards for operations managers to monitor and control warehouse activities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack**: React 18 with TypeScript, using Vite as the build tool and development server.

**UI Framework**: Radix UI primitives with shadcn/ui components styled using Tailwind CSS. The design system uses CSS variables for theming with support for light and dark modes.

**State Management**: TanStack Query (React Query) for server state management with optimistic updates and automatic cache invalidation. No global client state library is used - server state is the source of truth.

**Routing**: Wouter for lightweight client-side routing. The application currently has a single main dashboard route.

**Component Structure**:
- **Dashboard Layout**: Tab-based interface switching between Labor Management, Dock Scheduling, and Order Wave Creation views
- **Shared Components**: Reusable UI components in `client/src/components/ui/` following the shadcn/ui pattern
- **Feature Components**: Domain-specific components in `client/src/components/dashboard/` including Gantt chart labor schedule, schedule tables, wave tables, AI chat panel, and rules management

**Design Pattern**: Composition-based architecture where complex views are built from smaller, focused components. Data fetching happens at the page level and is passed down to presentational components.

**Labor Schedule Visualization**: The labor tasking tab uses a Gantt chart view showing worker schedules from 8 AM to 12 PM. Tasks are displayed as horizontal bars positioned by scheduled time, with widths representing duration (rounded to nearest hour). Color coding represents activity types (Loading, Putaway, Picking, Unloading) without status indicators.

**Order Wave Management**: The order wave creation tab displays a table titled "Order Waves" showing all waves with their status, priority, and order counts. The order count for each wave is a clickable link that opens a detailed dialog showing all individual orders within that wave, including customer name, item count, priority, zone, destination, and order status.

**AI Rules Management**: Each tab (Labor Tasking, Truck to Dock Scheduling, Order Wave Creation) includes an "Active AI Rules" section where users can create, edit, and manage automation rules. The "+ Add Rule" button opens a dialog allowing users to either manually enter a rule name and description, or upload a text file containing multiple rules (one per line). When a rule is successfully created, a green confirmation message appears at the top of the screen and automatically disappears after 3 seconds. All newly created rules are active by default and appear immediately in the rules list.

### Backend Architecture

**Technology Stack**: Node.js with Express.js framework, written in TypeScript and using ESM modules.

**API Design**: RESTful API with conventional CRUD operations. Routes follow the pattern `/api/{resource}` with standard HTTP methods (GET, POST, PUT, DELETE).

**Request/Response Handling**:
- JSON request body parsing with express.json()
- Structured error handling with custom error middleware
- Request logging middleware that tracks duration and response data for API routes

**Validation**: Zod schemas derived from Drizzle ORM table definitions ensure type-safe validation of incoming data.

**Development vs Production**: In development, Vite middleware is integrated directly into Express for HMR (Hot Module Replacement). In production, Express serves pre-built static assets.

**Storage Layer**: Abstracted behind an `IStorage` interface defined in `server/storage.ts`. This allows for easy swapping of storage implementations without changing business logic.

### Data Storage

**Database**: PostgreSQL accessed through Neon's serverless driver for connection pooling and edge compatibility.

**ORM**: Drizzle ORM with schema-first design. Database schema is defined in `shared/schema.ts` and shared between frontend and backend for type safety.

**Schema Design**:
- **users**: Basic authentication (username/password)
- **workers**: Employee records with zones, skills, and activity tracking
- **laborTasks**: Work assignments with priority, status, and worker assignments
- **trucks**: Vehicle tracking for inbound/outbound logistics
- **dockSchedules**: Time-slotted dock assignments linked to trucks
- **orderWaves**: Order batching and wave management with priority, status, and order counts
- **orders**: Individual orders within waves, tracking customer, items, priority, destination, and status
- **aiRules**: Configurable automation rules for the AI agent (supports labor, scheduling, and wave types)
- **chatMessages**: Conversation history with the AI assistant

**Migrations**: Managed through drizzle-kit with migrations output to `./migrations` directory. Schema changes are pushed using `npm run db:push`.

**Data Access Pattern**: Repository pattern where all database operations go through the storage interface. This provides a clean separation between data access and business logic.

### Authentication & Authorization

Currently implements basic user storage with username/password fields. No active authentication middleware is present in the routes, suggesting this is either a prototype or authentication is planned for future implementation.

### External Dependencies

**Database Service**: Neon Postgres (serverless PostgreSQL) accessed via `@neondatabase/serverless` driver. Requires `DATABASE_URL` environment variable.

**Session Management**: `connect-pg-simple` package included for PostgreSQL-backed session storage, though session middleware is not yet implemented in the codebase.

**UI Component Library**: Extensive use of Radix UI primitives (@radix-ui/*) providing accessible, unstyled component primitives that are styled with Tailwind CSS.

**Development Tools**:
- Replit-specific tooling for deployment and development environment integration
- Vite plugins for runtime error overlay and cartographer (Replit's code navigation tool)

**Type Safety**: Comprehensive TypeScript usage across the stack with shared types between frontend and backend through the `shared/` directory. Zod provides runtime validation that matches TypeScript types.

**Form Handling**: React Hook Form with Zod resolvers for type-safe form validation on the frontend.

**Date Utilities**: date-fns for date manipulation and formatting.

**Utility Libraries**:
- clsx and tailwind-merge (via cn utility) for conditional className composition
- class-variance-authority for component variant management
- nanoid for generating unique IDs