# Mercoto — Fresha-inspired marketplace foundation

Vehicle-care booking marketplace scaffold inspired by [Fresha](https://www.fresha.com), with design tokens from `DESIGN.md` and a Stitch HTML export (`code.html`).

## Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Backend  | ASP.NET Core Web API (.NET 9)       |

## Prerequisites

- Node.js 20+ (22.13+ recommended for latest ESLint)
- [.NET SDK](https://dotnet.microsoft.com/download) 9.x (or 8.x with `TargetFramework` change)

## Run locally

### Backend

```bash
cd backend
dotnet run
```

API: `http://localhost:5294`  
Health: `http://localhost:5294/api/health`

### Frontend

```bash
cd frontend
cp .env.example .env.development   # if needed
npm install
npm run dev
```

App: `http://localhost:5173`

Configure API base URL via `VITE_API_URL` (default `http://localhost:5294/api`).

### Frontend routes (Fresha-inspired consumer flows)

| Route | Page |
| ----- | ---- |
| `/` | Home — search hero, categories, recommended carousel |
| `/search` | Search results (`?q=&location=&category=`) |
| `/business/:id` | Business profile — services, team, reviews, about |
| `/book/:businessId` | Booking wizard — service → staff → time → confirm |
| `/favorites` | Saved venues (localStorage) |
| `/appointments` | My appointments list |
| `/appointments/:id` | Appointment detail — reschedule / cancel |
| `/login` | Sign in (demo — any email works) |
| `/profile` | User profile |
| `/shops` | Spare parts marketplace — browse shops & listings |
| `/shops/:shopId` | Shop detail — parts for sale, enquire to buy |

## Project layout

```
├── DESIGN.md          # Design system source of truth
├── code.html          # Stitch export reference
├── frontend/          # React SPA (home page + shared tokens)
├── backend/           # ASP.NET Core API stubs
└── docs/ROADMAP.md    # Planned feature areas
```

## API stubs (preview)

| Route                      | Purpose              |
| -------------------------- | -------------------- |
| `GET /api/health`          | Health check         |
| `GET /api/businesses`      | Marketplace listings |
| `GET /api/businesses/recommended` | Home carousel |
| `GET /api/services`        | Service catalog      |
| `GET /api/bookings`        | Bookings (stub)      |
| `POST /api/auth/login`     | Auth (501 stub)      |

## Build

```bash
cd frontend && npm run build
cd ../backend && dotnet build
```
