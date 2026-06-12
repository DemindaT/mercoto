# Mercoto product roadmap (Fresha-inspired)

Actionable next steps mapped to frontend routes and backend modules.

## Phase 1 — Consumer marketplace (MVP)

| Feature | Frontend route / module | Backend module |
| ------- | ------------------------ | -------------- |
| Search & filters | `/search` — `pages/SearchPage.tsx`, `features/search/` | `GET /api/businesses?location=&category=&q=` |
| Business profile | `/business/:id` — `pages/BusinessProfilePage.tsx` | `GET /api/businesses/{id}`, services, hours |
| Service menu | Profile tab “Services” | `GET /api/services?businessId=` |
| Online booking flow | `/book/:businessId` — wizard steps | `POST /api/bookings`, availability |
| Reviews & ratings | Profile tab “Reviews” | `GET /api/reviews?businessId=` |
| Favorites | `/favorites` | `POST/DELETE /api/favorites` |

## Phase 2 — Booking & calendar

| Feature | Frontend | Backend |
| ------- | -------- | ------- |
| Time-slot picker | `features/booking/TimeSlotPicker.tsx` | `GET /api/availability` |
| Staff selection | Booking step 2 | `GET /api/staff?businessId=` |
| My appointments | `/appointments` | `GET /api/bookings/me` |
| Reschedule / cancel | Appointment detail | `PATCH /api/bookings/{id}` |

## Phase 3 — Business dashboard (B2B)

| Feature | Frontend | Backend |
| ------- | -------- | ------- |
| Business onboarding | `/for-business/signup` | `POST /api/businesses` |
| Calendar & staff | `/dashboard/calendar` | `StaffController`, shifts |
| Client CRM | `/dashboard/clients` | `ClientsController` |
| Services & pricing | `/dashboard/services` | CRUD `ServicesController` |
| Multi-location | Location switcher in dashboard | `LocationsController` |

## Phase 4 — Payments & growth

| Feature | Frontend | Backend |
| ------- | -------- | ------- |
| Checkout & deposits | `/checkout` | `PaymentsController` + provider adapter |
| Marketing (offers, email) | `/dashboard/marketing` | `CampaignsController` |
| Notifications | Toast + `/settings/notifications` | `NotificationsController` |
| Mobile PWA | `vite-plugin-pwa` | Same API |

## Suggested folder growth

```
frontend/src/
  features/     # marketplace, booking, dashboard
  pages/        # route-level components
  api/          # typed clients per domain
backend/
  Controllers/  # one per domain area
  Services/     # business logic (add when stubs graduate)
  Domain/       # entities (add with EF Core / DB)
```

## Decisions to make soon

1. **Database**: PostgreSQL + EF Core vs. SQL Server — affects hosting and migrations.
2. **Auth**: ASP.NET Identity + JWT vs. external IdP (Auth0, Clerk).
3. **Payments**: Stripe Connect (marketplace) vs. regional provider for Sri Lanka.
4. **Next.js vs Vite**: Current choice is Vite SPA; migrate to Next.js if SEO for public listings is critical.
