# Enterprise Salary Management System

Enterprise-grade HR roster and salary analytics dashboard built using a decoupled micro-architecture, designed to handle 10,000+ employee allocations.

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Frontend**: ReactJS, Vite, Ant Design, TanStack React Query
- **Data Visualization**: Recharts (dynamic histograms & bar charts)
- **Validation**: Zod (shared schemas)
- **Testing**: Jest (Backend), Vitest + JSDOM (Frontend), Supertest

## Core Features & Architecture

1. **High-Performance DB Seeding**: Stream-based bulk generation of 10,000 diverse records using custom dictionaries in ~320ms.
2. **Resilience & Security**: IP-based Rate Limiter, recursive NoSQL payload sanitization, client-side global Error Boundaries, and skeleton loading screens.
3. **Advanced Telemetry Aggregations**: Native MongoDB `$bucket` and multi-level grouping pipelines.

---

## Deployment & Setup Guide

### Option 1: Docker & Docker Compose (Recommended)

To run the complete system (App + MongoDB) instantly in production mode:

1. Ensure Docker and Docker Compose are installed.
2. Run the following command at the repository root:
   ```bash
   docker-compose up --build
   ```
3. The app compiles the frontend static assets, bundles the Express server, spins up MongoDB, and exposes the application at **[http://localhost:3001](http://localhost:3001)**.

### Option 2: Local Development Setup

#### 1. Install Workspace Dependencies
```bash
npm install
```

#### 2. Environment Configuration
Copy `.env.example` to `.env` in the server workspace (or create a root `.env`):
```env
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/salary_management
```

#### 3. Run the High-Performance Seed Script
Seeding generates 10,000 simulated records using high-efficiency Parallel Bulk Write streams:
```bash
npm run seed -w server
```

#### 4. Run Development Servers
- Start the backend Express API (watch mode):
  ```bash
  npm run dev:server
  ```
- Start the frontend Vite server:
  ```bash
  npm run dev:client
  ```
  Open **[http://localhost:5173](http://localhost:5173)**.

---

## Verification & Testing

Our test suite is divided into server-side (Jest) and client-side (Vitest) suites.

- **Run Server-Side and Monorepo Tests (Jest)**:
  ```bash
  npm test
  ```
- **Run Client-Side Tests (Vitest)**:
  ```bash
  npm run test:client
  ```
- **Run ESLint Linter**:
  ```bash
  npm run lint
  ```
