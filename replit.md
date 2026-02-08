# Overview

This is an **Industrial Control Interface** — a full-stack web application that serves as a dashboard for monitoring and controlling CAN bus / TCP-connected industrial hardware boards. It displays real-time telemetry data (voltage, current, temperature, phase shift, uptime) from remote devices, provides network statistics with charts, and offers configuration settings for server connections, CAN interface parameters, and display preferences.

The app is also designed to have its frontend exportable for use with a C++ backend (via `cpp-httplib`) in Visual Studio, as described in the integration guide.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend

- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management with polling (boards refresh every 2 seconds, statistics every 5 seconds)
- **UI Components**: shadcn/ui component library (New York style) built on Radix UI primitives
- **Styling**: Tailwind CSS v4 with CSS variables for theming. The app uses a custom dark industrial theme with cyan accent colors, JetBrains Mono (monospace), Rajdhani (headings), and Inter (body) fonts
- **Charts**: Recharts library for throughput and error visualizations
- **Build Tool**: Vite with React plugin, outputs to `dist/public`
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`, `@assets/` maps to `attached_assets/`

### Pages
- `/input-board-data` — Main dashboard showing board telemetry in a table with search and seed functionality
- `/statistics` — Network throughput charts, error distribution, and aggregate board metrics
- `/settings` — Configuration form for server IP/port, protocol, CAN interface, baud rate, and display options
- Root `/` redirects to `/input-board-data`

### Layout
- Fixed left sidebar (264px wide) with navigation links and system status indicators
- Main content area with max-width container
- Industrial aesthetic with scanline effects and grid background texture

## Backend

- **Runtime**: Node.js with Express 5
- **Language**: TypeScript, executed via `tsx`
- **API Pattern**: RESTful JSON API under `/api/` prefix
- **Build**: esbuild bundles server to `dist/index.cjs` for production; Vite handles client build
- **Dev Mode**: Vite dev server runs as middleware with HMR support
- **Production Mode**: Express serves static files from `dist/public` with SPA fallback

### API Endpoints
- `GET /POST /PUT /DELETE /api/boards` — CRUD for board telemetry records
- `GET /PUT /api/settings` — Read and update application settings
- `GET /POST /api/statistics` — Read and create statistics entries
- `POST /api/seed` — Seed database with sample board data

## Database

- **Database**: PostgreSQL (required via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema validation
- **Schema Location**: `shared/schema.ts` (shared between client and server)
- **Migrations**: Drizzle Kit with `drizzle-kit push` command
- **Tables**:
  - `boards` — Board telemetry (id, status, voltage, current, temperature, phase_shift, last_message, uptime)
  - `settings` — Application configuration (singleton row with id "default")
  - `statistics` — Time-series network stats (rx/tx throughput, errors, latency, packet loss, bus utilization)

## Storage Layer

- `server/storage.ts` defines an `IStorage` interface and `DatabaseStorage` implementation
- Uses Drizzle's `onConflictDoUpdate` for upsert operations on boards and settings
- All database access goes through the exported `storage` singleton

## Validation

- Zod schemas auto-generated from Drizzle table definitions via `drizzle-zod`
- Request validation in route handlers with user-friendly error messages via `zod-validation-error`

# External Dependencies

- **PostgreSQL** — Primary data store, connected via `pg` pool with `DATABASE_URL` env var
- **Google Fonts** — JetBrains Mono, Rajdhani, Inter loaded via Google Fonts CDN
- **Replit Plugins** (dev only) — `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner` for development experience
- **No external auth** — No authentication/authorization system is implemented
- **No external APIs** — All data is self-contained in the PostgreSQL database