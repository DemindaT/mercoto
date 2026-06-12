# Mercoto Codebase Security & Structural Audit

**Audit date:** 2026-06-12  
**Scope:** Full-stack (React/Vite frontend + ASP.NET Core 9 / PostgreSQL backend)

---

## Executive Summary

This codebase is a **hybrid scaffold**: the **business partner workspace** (dashboard, clients, services, appointments, quotes, chat) is wired to a real PostgreSQL API with JWT auth and tenant checks, while the **consumer marketplace** (booking, cart, checkout, quotes, OTP login, sell-parts) remains largely **localStorage-driven demo logic** with static seed data.

Several **critical security issues** were found (committed database credentials, broken public-route auth coupling, fake OTP). Automated integration tests were added under `backend/Mercoto.Api.Tests/` to guard auth, BOLA, and public-route behavior.

---

## Architectural Flows

### 1. Consumer Marketplace (frontend-only persistence)

```
Home/Search → catalog.ts (static) → Business Profile → Booking Wizard
    → AppContext.addBooking() → localStorage (mercoto_bookings)
    → Appointments / Tracker / Invoice (all client-side state)
```

- **Auth:** Email/password and Google hit the real API; OTP login accepts any 6-digit code if a token exists.
- **Bookings:** Never call `POST /api/bookings` (backend returns 501 stub).
- **Quotes:** Customer submits via `addQuote()` → localStorage; `simulateQuoteBid()` fakes garage responses.
- **Favorites, cart, checkout, vehicles, chats:** localStorage with demo seed fallbacks.

### 2. Business Partner Workspace (live API)

```
Login (JWT) → /api/business/my → BusinessContext.loadAll()
    → Parallel fetch: profile, services, clients, appointments, quotes
    → CRUD via /api/business/{businessId}/… endpoints
```

- **Authorization:** `[Authorize]` + `IBusinessAccessService.HasBusinessAccessAsync()` (membership check).
- **Persistence:** EF Core → PostgreSQL; DTOs used on write paths (no direct entity binding from requests).
- **Gaps:** Team members and sales are hardcoded in `BusinessContext`; partner quote inbox previously merged demo seeds (now API-only in `BusinessContext`, but `AppContext` still seeds customer quotes).

### 3. Authentication

```
POST /api/auth/register-email | login-email | google | refresh
    → JWT access + refresh tokens (stored in localStorage)
    → Fallback authorization policy: deny unless [AllowAnonymous]
```

- Rate limiting on auth endpoints (20 req/min).
- Password hashing via `IPasswordHasher<AppUser>`.
- Dev-only: `POST /api/auth/dev-token`, reset token echoed in development.

### 4. Sell Parts / Shops

```
SellPartsContext → localStorage (DEMO_LISTINGS fallback)
Shops pages → spareparts.ts static data
```

No backend coupling.

---

## Findings by Severity

### High

| ID | Area | Finding | Status |
|----|------|---------|--------|
| H-01 | Secrets | **Committed Railway PostgreSQL credentials** in `backend/appsettings.Development.json` (host, user, password). File is now gitignored; example template added. **Rotate the exposed password immediately.** | Partially fixed |
| H-02 | Auth / Routes | Global `FallbackPolicy` requires authentication, but `Health`, `Businesses`, `Bookings`, `Services` lacked `[AllowAnonymous]`. Public marketplace calls failed with 401 unless logged in; frontend silently fell back to mock `catalog.ts`. | **Fixed** — `[AllowAnonymous]` added |
| H-03 | Dummy data | **Consumer bookings never persist to DB.** `BookingsController` is a 501 stub; `BookingPage` writes only to localStorage. Users believe bookings are saved server-side. | Open |
| H-04 | Auth | **OTP verification is a no-op.** `verifyOtp()` in `AppContext.tsx` checks token presence + 6-char length only; no server validation. Any code grants `phoneVerified`. | Open |
| H-05 | Data coupling | **Split-brain business IDs:** consumer `catalog.ts` uses string IDs (`"1"`…`"5"`); DB businesses use GUIDs. API `BusinessesController` serves static `SeedData`, not `Businesses` table. Marketplace and partner data are disconnected. | Open |
| H-06 | Auth | **Email enumeration** via `POST /api/auth/lookup-email` returns `exists` + `provider` for any address. Aids account discovery attacks. | Open |
| H-07 | Secrets | Default JWT signing key in `appsettings.json` (`change-this-signing-key-…`). Production startup blocks if unchanged, but repo clone is vulnerable if deployed without override. | Documented |

### Medium

| ID | Area | Finding | Status |
|----|------|---------|--------|
| M-01 | BOLA | `BusinessAccessService` checks **membership only**, not `BusinessRole`. Any staff member can delete clients, services, quotes (no owner/manager gate). | Open |
| M-02 | Orphan fields | `BookingPage` collects vehicle, services, date/time but never calls backend; orphan consumer checkout/cart flows similarly. | Open |
| M-03 | Resilience | Multi-entity writes (appointment + notification, quote + notification) use single `SaveChangesAsync` (atomic) but **no explicit transactions** for multi-step frontend flows (optimistic UI + fire-and-forget API in `BusinessContext`). Failed API calls leave stale optimistic state. | Open |
| M-04 | Dummy data | `withPartnerQuoteSeeds()` / `DEMO_PARTNER_QUOTE_REQUESTS` inject fake quote requests into customer/partner state. | Open (business side uses API) |
| M-05 | Dummy data | `BusinessInvoicePreviewPage` uses hardcoded `DEMO_ITEMS`; team `DEFAULT_TEAM` never syncs to API. | Open |
| M-06 | API | `ServicesController` returns stub message; public service catalog not implemented server-side. | Open |
| M-07 | Auth | Password reset token returned in API response when `IsDevelopment()` — acceptable for dev, must never ship to production config. | Acceptable in dev |

### Low

| ID | Area | Finding | Status |
|----|------|---------|--------|
| L-01 | Docs | `README.md` still describes auth/bookings as "501 stubs" though email auth is implemented. | Open |
| L-02 | SQL | No raw SQL / `FromSqlRaw` usage found. EF Core parameterized queries throughout. | Pass |
| L-03 | Mass assignment | Write controllers map explicit DTO fields to entities; no direct `[FromBody] Entity` binding. | Pass |
| L-04 | N+1 | List endpoints use `.Include()` appropriately; no loop-query anti-patterns detected in controllers. | Pass |
| L-05 | Frontend | Silent `catch` fallbacks in `api.businesses.*` mask API failures and serve static catalog data. | Open |

---

## OWASP Top 10 Assessment

| Risk | Finding |
|------|---------|
| A01 Broken Access Control | BOLA mitigated for business routes via membership checks; role granularity missing. Public routes were broken (now fixed). Consumer data has no server-side ownership model. |
| A02 Cryptographic Failures | Committed DB password (H-01); default JWT key (H-07). HTTPS redirection enabled outside Development. |
| A03 Injection | No SQL injection vectors found (EF Core only). |
| A04 Insecure Design | Dual persistence model (localStorage vs API) creates integrity/availability gaps. |
| A05 Security Misconfiguration | Fallback auth policy without `[AllowAnonymous]` on intended public routes (fixed). |
| A07 Identification & Auth Failures | Fake OTP (H-04); email enumeration (H-06). |
| A08 Software & Data Integrity | Optimistic UI without rollback on API failure. |

---

## Automated Tests Added

`backend/Mercoto.Api.Tests/SecurityAuditTests.cs`:

- Public health and businesses endpoints reachable without auth
- Business clients endpoint returns 401 without token
- Cross-tenant access returns 403 (BOLA)
- Member access returns 200
- `register-email` persists user to database
- Bookings create still returns 501 (documents known gap)

Run:

```bash
cd backend
dotnet test Mercoto.Api.Tests/Mercoto.Api.Tests.csproj
```

---

## Recommended Next Steps (not implemented)

1. **Rotate** exposed Railway database credentials immediately.
2. Add `ConsumerBooking` entity + implement `BookingsController` with user-scoped auth.
3. Replace OTP stub with real SMS provider + server-side verification.
4. Unify marketplace listings: migrate `Business` entity with rating/image fields; retire `SeedData.RecommendedBusinesses` for reads.
5. Add role-based policies (`Owner`, `Manager`) on destructive business operations.
6. Remove silent frontend fallbacks; surface API errors to users.
7. Wire consumer quote submission to `BusinessQuotesController` (or new consumer quotes API).
