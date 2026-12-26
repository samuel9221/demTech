# DeMenta Technologies Website

React (Vite) + Node/Express + PostgreSQL (Prisma). See `docs/` for the full system design.

## Structure
- `frontend/` React SPA (pages, components, design-system styles)
- `backend/` Express REST API + Prisma schema
- `docs/` Project documentation

## Quick start (local)
```
npm run install:all
cp backend/.env.example backend/.env   # fill in DATABASE_URL, DIRECT_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
cp frontend/.env.example frontend/.env
npm run db:migrate && npm run db:seed
npm run dev:backend   # terminal 1
npm run dev:frontend  # terminal 2
npm test              # API tests (no database needed)
```
Open http://localhost:5173, and http://localhost:5173/admin for the dashboard.

Docs: `docs/02-api-reference.md`, `docs/03-admin-guide.md`, `docs/04-deployment-guide.md`.
