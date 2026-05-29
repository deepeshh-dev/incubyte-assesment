# Enterprise Salary Management System

HR-facing roster and salary analytics for 10,000+ employee records. Monorepo with a Node.js/Express API and a React (Vite) client.

## Prerequisites

- Node.js 20+
- MongoDB 6+ (required from Commit 2 onward)

## Workspace layout

```
enterprise-salary-management/
├── package.json          # npm workspaces root
├── client/               # React + Vite (from Commit 9)
├── server/               # Express API
│   ├── src/
│   │   ├── app.js
│   │   ├── config/
│   │   ├── index.js
│   │   └── routes/
│   └── __tests/
└── __tests__/            # monorepo integration checks
```

## Commands

```bash
npm install
npm test              # all workspaces (Red-phase scaffold tests included)
npm run test:server
npm run test:client
npm run lint
```

Copy `.env.example` to `.env` before running the server locally.

## Commit roadmap

See project brief for the 14-commit delivery plan (skeleton → DB → repositories → services → API → seed → UI → hardening → docs).
