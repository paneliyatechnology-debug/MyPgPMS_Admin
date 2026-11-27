# MYPGPMS (HomeNest) Super Admin Panel

A standalone Next.js web application for centralized platform administration, property oversight, SaaS subscription management, financial monitoring, and audit observability for the **MYPGPMS (HomeNest)** ecosystem.

---

## Table of Contents

- [Features & Modules](#features--modules)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Architecture & Coding Standards](#architecture--coding-standards)
- [Authentication & Security](#authentication--security)
- [API Documentation](#api-documentation)

---

## Features & Modules

| Module | Route | Description |
| :--- | :--- | :--- |
| **Authentication** | `/` | Isolated Super Admin sign-in flow and session sign-out handling. |
| **Dashboard** | `/dashboard` | Platform KPIs, 6-month financial trajectory, PG type distribution chart, and recent platform activities with detail inspection. |
| **Properties (PGs)** | `/properties` | Registered PG directory with search, status/type/city filtering, creation (`/properties/new`), editing (`/properties/[id]/edit`), detail view, and status transitions. |
| **Subscriptions** | `/subscriptions` | SaaS subscription plan management (create, edit, activate/pause, and delete pricing tiers, limits, and features). |
| **Platform Financials** | `/financials` | Platform-wide payment and transaction monitoring with status filtering, detail inspection, and report exports. |
| **Audit Trail** | `/audits` | Filterable audit log across modules, actions, actors, and date ranges with before/after diff inspection. |
| **Profile & Security** | `/profile` | Super Admin account details (name, phone, profile photo) and password management. |

---

## Tech Stack

- **Framework**: Next.js 16.4.6 (App Router)
- **UI Library**: React 19.3.0
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + PrimeReact 10.9.9 (Lara Light Teal theme)
- **Icons**: PrimeIcons 8.0.2
- **Charts**: Chart.js 4.6.1
- **Linting**: ESLint 9 (`eslint-config-next`)

---

## Prerequisites

- **Node.js**: 18.x or higher (20.x recommended)
- **npm**: 9.x or higher
- **Backend Service**: Active HomeNest Backend running at `http://localhost:5000` (or configured via `NEXT_PUBLIC_BACKEND_URL`)

---

## Getting Started

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Configure environment variables**:

   Copy `.env.example` to `.env.local` (or `.env`) and update values as needed:

   ```bash
   cp .env.example .env.local
   ```

3. **Start the development server**:

   ```bash
   npm run dev
   ```

   The Super Admin Panel runs on **http://localhost:3001** by default to avoid port conflicts with the property admin portal on port `3000`.

4. **Build and run in production**:

   ```bash
   npm run build
   npm run start
   ```

---

## Environment Variables

Defined in [`.env.example`](.env.example):

| Variable | Description | Default |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_NAME` | Application display title | `"MYPGPMS Super Admin"` |
| `NEXT_PUBLIC_BACKEND_URL` | Base URL for the backend REST API | `"http://localhost:5000/api/v1"` |
| `NEXT_PUBLIC_SOCKET_URL` | Base URL for WebSocket / real-time connections | `"http://localhost:5000"` |

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server on port `3001`. |
| `npm run build` | Builds the optimized production bundle (`next build --webpack`). |
| `npm run start` | Serves the production build on port `3001`. |
| `npm run lint` | Runs ESLint across the project. |
| `npx tsc --noEmit` | Runs TypeScript static type-checking without emitting files. |

---

## Project Structure

```text
homenest_superadmin/
├── app/                        # Next.js App Router pages and layouts
│   ├── (dashboard)/            # Authenticated Super Admin workspace routes
│   │   ├── audits/             # Audit Trail module
│   │   ├── dashboard/          # Platform Operations Dashboard
│   │   ├── financials/         # Platform Financials & Payments
│   │   ├── profile/            # Super Admin Profile & Password
│   │   ├── properties/         # PG Properties (list, new, [id]/edit)
│   │   └── subscriptions/      # Subscription & Plan Management
│   ├── globals.css             # Global Tailwind & PrimeReact theme overrides
│   ├── layout.tsx              # Root layout & providers
│   └── page.tsx                # Super Admin login page
├── components/
│   ├── auth/                   # Authentication forms & guards
│   ├── layout/                 # DashboardShell, Sidebar, and Topbar
│   ├── modules/                # Feature-specific modals, charts, and tables
│   ├── providers/              # App-level context & PrimeReact providers
│   └── ui/                     # Reusable UI primitives (Button, FormInput, PageHeader, PhotoUpload, etc.)
├── hooks/                      # Custom React hooks
├── lib/                        # API client, date/currency formatters, toast, and utilities
├── public/                     # Static assets
├── services/                   # Domain-isolated API service modules
├── types/                      # TypeScript interfaces and API response types
├── proxy.ts                    # Route protection proxy/middleware
├── .env.example                # Environment variable template
├── API_SPECIFICATION.md        # Backend endpoint and schema reference
├── eslint.config.mjs           # ESLint configuration
├── next.config.ts              # Next.js configuration
├── package.json                # Dependencies and npm scripts
└── tsconfig.json               # TypeScript compiler configuration
```

---

## Architecture & Coding Standards

- **Naming Conventions**:
  - Components: `PascalCase` exports; kebab-case filenames in `components/`.
  - Hooks: `use`-prefixed `camelCase` in `hooks/`.
  - Services & Types: Domain-grouped modules (`*.service.ts` in `services/`, `*.ts` in `types/`).
  - Constants: `UPPER_SNAKE_CASE` for module-level constants.
- **API Layer**:
  - All HTTP requests route through the centralized client in `lib/`, providing request deduplication, response caching where appropriate, automatic `401` token refresh handling, and consistent error surfacing via toast notifications.
  - UI components must consume functions from `services/` rather than calling `fetch` directly.
- **Component Design**:
  - Shared primitives live in `components/ui/` and are reused across modules to preserve consistent spacing, typography, and emerald brand styling (`#175c46`).
  - Keep page components modular; extract complex forms, modals, and charts into `components/modules/`.
- **Quality Checks**:
  - Before committing or deploying changes, verify that `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass with zero errors.

---

## Authentication & Security

- **Isolated Sessions**: Super Admin authentication uses dedicated storage/cookie keys so sessions do not collide with regular property admin portals running on the same host.
- **Role Enforcement**: Access to `(dashboard)` routes is restricted to authenticated users with `super_admin` / `superadmin` role privileges; unauthorized or expired sessions are redirected to `/`.
- **Credential Hygiene**: Never commit `.env` or `.env.local` files containing secrets or environment-specific credentials.

---

## API Documentation

- Backend repository: `D:\HomeNest_Backend`
- For endpoint contracts, payload formats, and schema notes, see [API_SPECIFICATION.md](API_SPECIFICATION.md).
