# DeMenta Technologies Website

React (Vite) + Node/Express + PostgreSQL (Prisma). See `docs/` for the full system design.

## Structure
- `frontend/` React SPA (pages, components, design-system styles)
- `backend/` Express REST API + Prisma schema
- `docs/` Project documentation

## Quick start
```
npm install
cp backend/.env.example backend/.env   # fill in DATABASE_URL, JWT_SECRET
cp frontend/.env.example frontend/.env
npm run db:migrate && npm run db:seed
npm run dev:backend   # terminal 1
npm run dev:frontend  # terminal 2
npm test --workspace backend   # API smoke tests (no database needed)
```

API details: `docs/02-api-reference.md`. Admin guide: `docs/03-admin-guide.md`.

After seeding, open http://localhost:5173/admin and sign in with ADMIN_EMAIL / ADMIN_PASSWORD from `backend/.env`.
