# DeMenta Technologies — Website System Design Document

**Version:** 1.1 · **Date:** December 8, 2026 · **Prepared for:** DeMenta Technologies (Uganda)

---

## 1. Project Overview

### 1.1 Purpose
A professional, mobile-first corporate website for DeMenta Technologies, a Uganda-based startup tech enterprise. The site will present the company's services, build credibility with prospective clients, showcase past work, and generate leads through a working contact system. A password-protected admin dashboard will let staff manage content (blog, portfolio, team) without touching code.

### 1.2 Business Context (as understood — please correct any assumptions)
- **Company:** DeMenta Technologies
- **Location:** Uganda (Kampala assumed as primary base — confirm)
- **Services:**
  1. Graphics Design
  2. Custom Software Building (web, mobile, business systems; includes system design & analysis)
  3. Computer Training
  4. Help Desk (IT support)
  5. Computer Repair & Maintenance
  6. EduTech (digital tools for teaching and learning)
  7. Digital content creation (social media, video, learning materials)
  8. More can be added at any time: the services list is data-driven (`frontend/src/data/site.js`, later the admin dashboard)
- **Flagship products:**
  1. **GoodSchool** — Learning Management System (LMS) for primary and secondary schools
  2. **E-Vote** — electronic voting system for schools and other organisations
  3. **deChat** — chat app: messaging, status updates, movies and other services found in other chat apps
- **Target audience:** Schools (primary & secondary), SMEs, organisations needing voting/management systems, individuals needing IT training, walk-in clients needing repairs, and consumers for deChat.
- **Brand color:** Logo supplied. Its core colour is deep indigo-navy `#262262` on white (a fox-head mark with a Wi-Fi/signal motif inside a circle). The site theme stays **blue** and is built around that exact brand colour, with brighter blues for interactive elements (see Section 7).

> **⚠️ Placeholders used throughout this build:** company address, phone, email, team bios, and real project/portfolio content are not yet available to me. (Logo is now supplied.) I'll use realistic Ugandan placeholder content (e.g. `+256 7XX XXX XXX`, `Kampala, Uganda`) that you can swap out — I'll flag exactly where in the code.

### 1.3 Goals
- Highly responsive across mobile, tablet, and desktop (mobile-first, since a large share of Ugandan web traffic is mobile).
- Fast-loading on average/lower-bandwidth mobile connections (common in Uganda) — lightweight assets, lazy loading, compressed images.
- Professional visual identity in blue, consistent typography and spacing.
- Editable content via an admin dashboard (no code changes needed for routine updates).
- SEO-friendly so the company is discoverable by local businesses searching for tech services.
- Working contact/inquiry pipeline (form → stored in DB → optionally emailed to staff).

### 1.4 Non-Functional Requirements
| Requirement | Target |
|---|---|
| Responsiveness | Fluid layout, breakpoints at ~480px / 768px / 1024px / 1280px |
| Performance | LCP < 2.5s on 3G/4G, images optimized/lazy-loaded |
| Accessibility | WCAG 2.1 AA baseline (contrast, keyboard nav, alt text) |
| Availability | Standard uptime via managed hosting (no custom infra needed at this stage) |
| Security | Hashed passwords (bcrypt), JWT auth for admin, HTTPS, input validation/sanitization, rate-limited contact form |
| Cost | Favor free/low-cost tiers suitable for an early-stage Ugandan startup |
| Maintainability | Clear component structure, documented API, seed scripts for demo data |

### 1.5 Constraints
- Solo/small team maintaining the codebase.
- Budget-conscious hosting (startup stage).
- Content (copy, images, real team/portfolio info) mostly placeholder until supplied.

---

## 2. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **React** (Vite) + React Router | Component reuse across pages, fast dev server, easy to extend into a richer app later |
| Styling | Plain CSS with CSS variables (design tokens) + a small utility layer | Full control over the blue theme, no framework lock-in, small bundle size — good for low-bandwidth users |
| Backend | **Node.js + Express** | Matches your choice, huge ecosystem, simple REST API, pairs naturally with React |
| Database | **PostgreSQL** | Relational integrity for structured content (services, team, portfolio, blog, messages, admin users) |
| ORM | **Prisma** | Type-safe queries, easy migrations, good fit for Postgres + Node |
| Auth | JWT (access token) + bcrypt password hashing for the admin dashboard | Stateless, simple to reason about for a single-admin-role system |
| File/image uploads | Local `/uploads` folder in dev; recommend **Cloudinary** free tier in production (fast image delivery, no server disk management) |
| Email (contact form) | **Nodemailer** via an SMTP provider (e.g. Gmail app password or a transactional email service like Resend/SendGrid free tier) |

**Blog:** deferred to Phase 2 (schema kept in the design below, not built at launch).

**Why this combination:** it keeps everything in JavaScript/TypeScript end-to-end (one language across the stack — easier for a small team), has strong free-tier hosting options, and every piece here has been used successfully by startups your size.

---

## 3. High-Level Architecture

```
                         ┌─────────────────────────┐
                         │        Visitors          │
                         │  (desktop / mobile / tab) │
                         └────────────┬─────────────┘
                                      │ HTTPS
                                      ▼
                    ┌───────────────────────────────┐
                    │     React Frontend (SPA)       │
                    │  Vite build → static hosting   │
                    │  (Vercel / Netlify)            │
                    └────────────┬───────────────────┘
                                 │ REST (JSON) over HTTPS
                                 ▼
                    ┌───────────────────────────────┐
                    │   Express API Server           │
                    │   (Render / Railway)           │
                    │  - /api/services                │
                    │  - /api/portfolio                │
                    │  - /api/team                     │
                    │  - /api/blog                     │
                    │  - /api/contact                  │
                    │  - /api/auth  (admin login)      │
                    │  - /api/admin/* (protected CRUD) │
                    └────────────┬───────────────────┘
                                 │ Prisma ORM
                                 ▼
                    ┌───────────────────────────────┐
                    │   PostgreSQL Database          │
                    │   (managed: Neon / Supabase /  │
                    │    Render Postgres)             │
                    └───────────────────────────────┘

                    ┌───────────────────────────────┐
                    │   Cloudinary (image storage)    │◄── image uploads from Admin
                    └───────────────────────────────┘
                    ┌───────────────────────────────┐
                    │   SMTP / Resend (email)         │◄── contact form notifications
                    └───────────────────────────────┘
```

**Data flow example — visitor submits contact form:**
1. React form → `POST /api/contact` with name/email/message.
2. Express validates + sanitizes input, stores row in `contact_messages`.
3. Server sends an email notification to DeMenta staff via Nodemailer.
4. Response confirms success to the visitor (toast/message on the page).

**Data flow example — admin publishes a blog post:**
1. Admin logs in → `POST /api/auth/login` → receives JWT.
2. Admin dashboard sends `POST /api/admin/blog` with JWT in `Authorization` header.
3. Express middleware verifies JWT → Prisma writes to `blog_posts` table.
4. Public site's `/api/blog` (no auth) reads and displays published posts.

---

## 4. Site Map

| Page | Path | Purpose |
|---|---|---|
| Home | `/` | Hero, services overview, flagship products, why-us, featured projects, CTA |
| About | `/about` | Company story, mission/vision, values |
| Services | `/services` | Graphics design, custom software, training, help desk, repair & maintenance, others |
| Products | `/products` | Overview of GoodSchool, E-Vote, deChat |
| Product Detail | `/products/:slug` | Features, who it's for, screenshots, request-demo CTA |
| Portfolio | `/portfolio` | Grid of past projects with images/descriptions |
| Team | `/team` | Staff profiles (photo, role, bio) |
| Contact | `/contact` | Contact form, map/location, phone/email/social |
| Admin Login | `/admin/login` | Staff sign-in |
| Admin Dashboard | `/admin` | Protected CRUD for services, products, portfolio, team, and viewing contact/demo requests |
| *Blog (Phase 2)* | `/blog`, `/blog/:slug` | Deferred past launch |

---

## 5. Data Model (PostgreSQL via Prisma)

```
users (admin accounts)
├─ id            UUID PK
├─ name          text
├─ email         text UNIQUE
├─ password_hash text
├─ role          enum('admin','editor')
├─ created_at    timestamp

services
├─ id            UUID PK
├─ title         text
├─ slug          text UNIQUE
├─ summary       text
├─ description   text
├─ icon          text            -- icon identifier
├─ order         int             -- for manual display ordering
├─ created_at    timestamp

portfolio_projects
├─ id            UUID PK
├─ title         text
├─ slug          text UNIQUE
├─ client_name   text (nullable)
├─ summary       text
├─ description   text
├─ image_url     text
├─ tags          text[]           -- e.g. {"web","mobile","POS system"}
├─ featured      boolean
├─ created_at    timestamp

team_members
├─ id            UUID PK
├─ name          text
├─ role          text
├─ bio           text
├─ photo_url     text
├─ social_links  jsonb            -- {linkedin, twitter, github}
├─ order         int
├─ created_at    timestamp

products
├─ id            UUID PK
├─ name          text            -- GoodSchool, E-Vote, deChat
├─ slug          text UNIQUE
├─ tagline       text
├─ description   text
├─ features      text[]
├─ audience      text
├─ image_url     text
├─ status        enum('live','beta','coming_soon')
├─ link_url      text (nullable)
├─ order         int
├─ created_at    timestamp

blog_posts  (PHASE 2 — not built at launch)
├─ id            UUID PK
├─ title         text
├─ slug          text UNIQUE
├─ excerpt       text
├─ content       text             -- markdown or HTML
├─ cover_image   text
├─ author_id     UUID FK → users.id
├─ published     boolean
├─ published_at  timestamp (nullable)
├─ created_at    timestamp

contact_messages
├─ id            UUID PK
├─ name          text
├─ email         text
├─ phone         text (nullable)
├─ subject       text
├─ type          enum('general','demo_request','support')
├─ product_id    UUID FK → products.id (nullable)
├─ message       text
├─ status        enum('new','read','archived')
├─ created_at    timestamp
```

---

## 6. API Design (REST)

### Public endpoints (no auth)
```
GET   /api/services
GET   /api/services/:slug
GET   /api/products
GET   /api/products/:slug
GET   /api/portfolio
GET   /api/portfolio/:slug
GET   /api/team
POST  /api/contact              (rate-limited)
```

### Auth
```
POST  /api/auth/login           -> { token, user }
POST  /api/auth/logout
GET   /api/auth/me              (verify token, return current admin)
```

### Admin endpoints (JWT-protected, `Authorization: Bearer <token>`)
```
POST/PUT/DELETE  /api/admin/services/:id?
POST/PUT/DELETE  /api/admin/portfolio/:id?
POST/PUT/DELETE  /api/admin/team/:id?
POST/PUT/DELETE  /api/admin/products/:id?
GET              /api/admin/contact           (list all inquiries)
PATCH            /api/admin/contact/:id       (mark read/archived)
```

**Standard response shape:**
```json
{ "success": true, "data": { ... } }
{ "success": false, "error": "Message describing what went wrong" }
```

---

## 7. Design System (Blue Theme)

| Token | Value (proposed) | Usage |
|---|---|---|
| `--color-brand` | `#262262` | Logo colour — header/footer, headings, hero background |
| `--color-primary` | `#2F5BEA` | Buttons, links, highlights (brighter blue for contrast on white) |
| `--color-accent` | `#6C95FF` | Hover states, secondary accents, gradients |
| `--color-bg` | `#FFFFFF` | Page background |
| `--color-bg-alt` | `#F3F5FD` | Section alternation |
| `--color-text` | `#1A1B33` | Body text |
| `--color-text-muted` | `#5B6078` | Secondary text |
| Font (headings) | Poppins / Inter (system-loaded, no heavy web-font bloat) | |
| Font (body) | Inter / system-ui | |
| Breakpoints | 480 / 768 / 1024 / 1280 px | Mobile-first `min-width` media queries |

Full component-level design tokens (buttons, cards, forms, nav) will be finalized in the **frontend build step**, referencing the `frontend-design` and `modern-web-guidance` best-practice guides for current responsive/CSS techniques (container queries, `:has()`, view transitions where useful, `content-visibility` for performance).

---

## 8. Hosting & Deployment Recommendation (Uganda-friendly, low-cost)

| Component | Recommendation | Notes |
|---|---|---|
| Frontend (React build) | **Vercel** (free tier) | Global CDN — fast even from Uganda; auto-deploys from GitHub |
| Backend (Express API) | **Render** (free/low-cost web service tier) | Simple deploy from GitHub, supports Node out of the box |
| Database | **Neon** or **Supabase** (free Postgres tier) | Managed Postgres, generous free allowance for a startup's early traffic |
| Images | **Cloudinary** (free tier) | Offloads image storage/optimization from your server |
| Domain | `.ug` via **Uganda Registry Network Information Centre (UGRegistry)** or a `.com` via any registrar | `.co.ug` reads as more locally credible; `.com` is more globally standard — your call |
| Email | Google Workspace (paid, most professional) or free SMTP via a Gmail app password to start | For `info@dementatechnologies.co.ug`-style addresses |

This combination has **no server to maintain**, scales automatically, and all tiers listed have free starting plans — appropriate for a startup validating traffic before committing to a VPS.

---

## 9. Build Roadmap (how we'll proceed, step by step)

1. ✅ **Documentation** (this document, v1.1)
2. ✅ **Project structure** — repo layout (`/frontend`, `/backend`, shared configs)
3. ✅ **Design system & UI components** — reusable Button, Card, Navbar, Footer, Form components in the blue theme
4. ✅ **Backend** — Express app, Prisma schema/migrations, seed data, all API routes
5. ✅ **Frontend pages** (all built: ✅ Home, ✅ About, ✅ Services, ✅ Products, ✅ Portfolio, ✅ Team, ✅ Contact)
6. ✅ **Admin dashboard** — login, messages, CRUD for services/products/portfolio/team, site settings, password change; public site now loads all content from the database
7. ⏳ **Integrations** (Cloudinary uploads and awaited contact email are built; setup in docs/04-deployment-guide.md) — contact form email notifications, image upload to Cloudinary
8. **Testing & polish** — responsiveness pass on real breakpoints, accessibility check, performance pass
9. **Deployment guide** — step-by-step for Vercel + Render + Neon

---

## 10. Open Questions / Please Confirm

1. **Services:** Which "other" services should appear (networking, IT consulting, web hosting, hardware sales)? Is *system design & analysis* part of Custom Software, or its own card?
2. **Contact details:** area in Uganda, phone/WhatsApp, email, social links.
3. **Domain:** not owned yet; register before launch (covered in Step 9).
4. **Products:** are GoodSchool, E-Vote and deChat live, beta or coming soon? Any live links or screenshots?
5. **Team & portfolio:** real names/photos/projects, or placeholders for now?
6. **Languages:** English only?

---

*Next: Step 3 — design system & UI components.*
