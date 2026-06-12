# Mercoto platform flow (frontend demo)

Blueprint implementation map for Phases 1–4. Demo mode uses `localStorage`; OTP accepts any **6 digits**; payments are simulated.

## Phase 1 — Entry & onboarding

| Step | Route | Notes |
|------|-------|--------|
| Login / Register | `/login` | Google/Facebook → mandatory mobile → 6-digit SMS OTP |
| Email (legacy) | `/login/email`, `/signup` | Optional |
| Digital Glovebox | `/onboarding` | VIN, plate, make/model/year dropdowns, fuel/transmission; duplicate plate → ownership transfer |

## Phase 2 — Five paths

| Path | Entry | Flow |
|------|-------|------|
| 1 Direct booking | `/book/:businessId` | Vehicle → multi-service checkboxes → smart calendar (3 bays) → confirm → draft job card + `.ics` + SMS preview |
| 2 Price compare | `/compare` | Package grid → Book Now → Path 1 |
| 3 Custom quote | `/quote/new` | Up to 5 photos → bid → Accept → `/quotes/:id/schedule` |
| 4 Parts shop | `/shops`, `/shops/:id` | Filtered by glovebox vehicle; `/checkout` shipping + card |
| 5 Chat | `/messages` + floating button | Thread list (demo) |

Hub: `/dashboard`

## Phase 3 — Appointment day

| Step | Where | Demo |
|------|-------|------|
| Triage / check-in | Garage tablet (not built) | — |
| Live tracker | `/appointments/:id` | “Start service demo” |
| Digital supplement | Same | Approve / decline with photo |

## Phase 4 — Checkout & history

| Step | Route |
|------|-------|
| Invoice | `/appointments/:id/invoice` |
| Pay (Apple/Google/card) | `/appointments/:id/pay` |
| Rating (60 min after PAID) | `/appointments/:id/rate` |
| Service history archive | `/profile` → Service history |

## Key files

- `frontend/src/context/AppContext.tsx` — auth, bookings, quotes, cart
- `frontend/src/lib/smartCalendar.ts` — bay capacity
- `frontend/src/data/vehicleCatalog.ts` — make/model/year
- `frontend/src/pages/BookingPage.tsx` — Path 1
- `frontend/src/pages/OtpLoginPage.tsx` — Phase 1 auth

## Run locally

```bash
cd backend && dotnet run    # :5294
cd frontend && npm run dev    # :5173
```
