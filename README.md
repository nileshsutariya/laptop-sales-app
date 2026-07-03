# LaptopSales — Full Stack Sales Operations App

A minimal but production-shaped full stack application for a laptop sales business, built as a Full Stack Developer assignment.

**Stack:** Next.js 14 (App Router) + Tailwind CSS · Node.js + Express · Zod · Prisma · PostgreSQL · JWT Auth · Docker

## Features

1. **User Management** — Admin-only CRUD over user accounts (create, list/search, edit role & status, delete).
2. **Contacts Management** — CRUD with First/Last name, Address, Company, Email, Phone.
3. **Catalog Management** — CRUD over laptop items: barcode, name, price, description, image, rating, stock. Browsable by any signed-in user, mutable by admins.
4. **Quote Management** — CRUD over sales quotes tied to a Contact, with multiple line items pulled from the Catalog. Total is computed server-side from live catalog prices.
5. **GenAI Laptop Assistant** — Chat interface where a user describes their needs (budget/use case) and gets a recommendation drawn from the live catalog. Uses OpenAI if `OPENAI_API_KEY` is set, otherwise falls back to a deterministic rule-based matcher — so the feature works with zero external dependencies.
6. **Register / Sign in / Sign out** — JWT-based auth with httpOnly access + refresh token cookies and silent refresh on the frontend.

## Architecture

```
laptop-sales-app/
├── backend/                  Node.js + Express REST API (MVC-style modules)
│   ├── prisma/schema.prisma  Data model (User, Contact, CatalogItem, Quote, QuoteItem)
│   ├── prisma/seed.js        Seeds an admin user, a sample user, contact & catalog
│   └── src/
│       ├── app.js            Express app: security middleware, routes, error handling
│       ├── server.js         Entrypoint
│       ├── config/db.js      Shared Prisma client
│       ├── middlewares/      auth (JWT + RBAC), zod validation, centralized errors
│       ├── utils/            ApiError, asyncHandler, jwt helpers
│       └── modules/          One folder per domain — each is Model (Prisma) + Controller + Routes + Zod Validator
│           ├── auth/         register, login, logout, refresh, me
│           ├── users/        admin user CRUD
│           ├── contacts/     contacts CRUD
│           ├── catalog/      catalog CRUD
│           ├── quotes/       quotes CRUD (+ service for pricing/quote numbers)
│           └── genai/        laptop recommendation endpoint
├── frontend/                 Next.js 14 App Router + Tailwind CSS
│   └── src/
│       ├── app/               one route per screen (login, register, dashboard, users, contacts, catalog, quotes, assistant)
│       ├── context/AuthContext.js   client-side auth state, backed by /api/auth/me
│       ├── lib/api.js         axios instance with automatic silent token refresh
│       └── components/        Navbar, ProtectedRoute, Modal, form primitives
└── docker-compose.yml         postgres + backend + frontend, one command to run everything
```

### Why this structure

- **Modular "MVC-lite"**: each backend module has its own **Model** (defined centrally in `prisma/schema.prisma`), **Controller** (`*.controller.js`, request/response + orchestration), **Routes** (`*.routes.js`, REST endpoints + middleware wiring), and **Validator** (`*.validator.js`, Zod schemas) — mirroring MVC while staying idiomatic for a Prisma/Express codebase.
- **REST**: All frontend/backend communication goes through versionless REST endpoints under `/api/*`, using standard HTTP verbs and status codes.
- **Validation**: Every mutating endpoint validates `body`/`params`/`query` with Zod before touching the database; validation errors return `400` with field-level messages consumed directly by the frontend forms.
- **AuthN/AuthZ**: JWT access tokens (short-lived, 15m) + refresh tokens (7d), both delivered as httpOnly cookies. `authenticate` middleware verifies the access token; `authorize('ADMIN')` middleware enforces role-based authorization (RBAC) on top. The frontend axios client transparently retries a request once after a silent `/auth/refresh` on a `401`.

## Data model

- `User(id, firstName, lastName, email, password, role[ADMIN|USER], isActive)`
- `Contact(id, firstName, lastName, address, company, email, phone)`
- `CatalogItem(id, barcode, name, price, description, imageUrl, rating, stock)`
- `Quote(id, quoteNumber, contactId, userId, status[DRAFT|SENT|ACCEPTED|REJECTED], totalAmount, notes)`
- `QuoteItem(id, quoteId, catalogItemId, quantity, unitPrice)` — line items; `unitPrice` is snapshotted from the catalog at quote-creation time.

## API summary (all under `/api`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | public | Create account (first user auto-becomes ADMIN) |
| POST | `/auth/login` | public | Sign in, sets JWT cookies |
| POST | `/auth/logout` | public | Clears JWT cookies |
| POST | `/auth/refresh` | cookie | Silently rotate the access token |
| GET | `/auth/me` | user | Current user profile |
| GET/POST/PUT/DELETE | `/users[/:id]` | ADMIN | User management |
| GET/POST/PUT/DELETE | `/contacts[/:id]` | user | Contacts CRUD |
| GET/POST/PUT/DELETE | `/catalog[/:id]` | user (GET), ADMIN (mutate) | Catalog CRUD |
| GET/POST/PUT/DELETE | `/quotes[/:id]` | user | Quotes CRUD (users see only their own; admins see all) |
| POST | `/genai/chat` | user | Laptop recommendation chat |

## Running locally with Docker (recommended)

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:4000
- Postgres: localhost:5432

The backend container automatically runs `prisma db push` and seeds the database on first boot with:

- Admin: `admin@laptopsales.com` / `Admin@123`
- User: `user@laptopsales.com` / `User@123`

Optionally set `OPENAI_API_KEY` in your shell before `docker compose up` to power the assistant with a real LLM instead of the built-in rule-based recommender.

## Running locally without Docker

**Backend**
```bash
cd backend
cp .env.example .env      # point DATABASE_URL at your local Postgres
npm install
npx prisma db push
node prisma/seed.js
npm run dev                # http://localhost:4000
```

**Frontend**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:3000
```

## Notes / scope

This is intentionally a minimal demonstration of coding strength rather than a feature-complete product: no pagination UI beyond a fixed page size, no file upload for catalog images (URL field instead), no email verification. All five required domains (Users, Contacts, Catalog, Quotes, GenAI) plus auth are fully wired end-to-end with real validation, real auth/authorization, and a real relational schema.
