# API Reference — Frontend (Angular)

## Struktur Frontend

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── models/
│   │   │   │   ├── user.model.ts       # User, UserCreate, UserUpdate, LoginResponse
│   │   │   │   ├── event.model.ts      # Event, EventClass, EventCreate, EventClassCreate
│   │   │   │   └── ticket.model.ts     # Ticket, Payment, TicketPurchase, TicketPurchaseResponse
│   │   │   ├── services/
│   │   │   │   ├── auth.service.ts     # login, register, me, logout, token management
│   │   │   │   ├── user.service.ts     # me, updateMe, admin CRUD
│   │   │   │   ├── event.service.ts    # list, getBySlug, admin CRUD, createClass
│   │   │   │   ├── ticket.service.ts   # purchase, listMine, adminList, adminVerify
│   │   │   │   └── payment.service.ts  # listMine, getMine, refresh, adminList, adminUpdate
│   │   │   ├── interceptors/
│   │   │   │   ├── auth.interceptor.ts   # inject Bearer token, skip /auth
│   │   │   │   └── error.interceptor.ts # 401 → redirect /login
│   │   │   └── guards/
│   │   │       └── auth.guard.ts         # canActivate + canActivateChild, role check
│   │   ├── shared/
│   │   │   └── components/
│   │   │       ├── status-badge.component.ts  # <app-status-badge [status]="p.status">
│   │   │       ├── pagination.component.ts    # <app-pagination [meta]="meta" (pageChange)>
│   │   │       ├── not-found.component.ts
│   │   │       └── unauthorized.component.ts
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── login.component.ts      # /login
│   │   │   │   └── register.component.ts   # /register
│   │   │   ├── landing/
│   │   │   │   └── landing.component.ts    # / (list event UPCOMING)
│   │   │   ├── profile/
│   │   │   │   ├── profile.component.ts    # /profile
│   │   │   │   └── feature.routes.ts
│   │   │   ├── tickets/
│   │   │   │   ├── tickets.component.ts    # /tickets
│   │   │   │   └── feature.routes.ts
│   │   │   ├── payments/
│   │   │   │   ├── payments.component.ts   # /payments
│   │   │   │   └── feature.routes.ts
│   │   │   ├── events/                     # [EMPTY] — ready untuk CRUD admin
│   │   │   ├── admin/                        # [EMPTY] — ready untuk dashboard admin
│   │   │   └── users/                      # [EMPTY]
│   │   ├── pages/
│   │   │   └── detail/
│   │   │       └── event-detail.component.ts  # /events/:slug
│   │   ├── app.routes.ts
│   │   ├── app.config.ts
│   │   ├── app.html
│   │   └── app.ts
│   ├── environments/
│   │   ├── environment.ts       # dev: localhost:3000
│   │   └── environment.prod.ts  # prod: Render
│   ├── index.html
│   ├── main.ts
│   └── styles.scss              # Bootstrap + Bootstrap Icons
```

## Routes

| Path | Component | Guard | Data |
|------|-----------|-------|------|
| `/` | LandingComponent | — | — |
| `/events/:slug` | EventDetailComponent | — | — |
| `/login` | LoginComponent | — | — |
| `/register` | RegisterComponent | — | — |
| `/profile` | ProfileComponent | AuthGuard | `role: USER` |
| `/tickets` | TicketsComponent | AuthGuard | `role: USER` |
| `/payments` | PaymentsComponent | AuthGuard | `role: USER` |
| `/admin` | (lazy) | AuthGuard | `role: ADMIN` |
| `/unauthorized` | UnauthorizedComponent | — | — |
| `**` | NotFoundComponent | — | — |

## Service Layer

### AuthService
- `login(email, password)` → POST `/auth/login` → simpan token + user ke localStorage
- `register({name, email, password})` → POST `/auth/register`
- `me()` → GET `/auth/me` → refresh session
- `logout()` → hapus token, redirect `/`
- `getToken()`, `hasToken()`, `getCurrentUser()`

### EventService
- `list({status, featured, page, perPage})` → GET `/events`
- `getBySlug(slug)` → GET `/events/:slug`
- `getClasses(eventId)` → GET `/events/:eventId/classes`
- `adminCreate(data)` → POST `/events/admin` (multipart/form-data)
- `adminUpdate(id, data)` → PATCH `/events/admin/:id`
- `adminDelete(id)` → DELETE `/events/admin/:id`
- `createClass(eventId, data)` → POST `/events/admin/:eventId/classes`

### TicketService
- `purchase({eventClassId, quantity})` → POST `/tickets` → `{tickets, payment, snapUrl}`
- `listMine({eventClassId, status, page, perPage})` → GET `/tickets`
- `getMine(id)` → GET `/tickets/:id`
- `adminList(filters)` → GET `/tickets/admin`
- `adminVerify(code)` → POST `/tickets/verify`

### PaymentService
- `listMine({status, page, perPage})` → GET `/payments`
- `getMine(id)` → GET `/payments/:id`
- `refresh(id)` → POST `/payments/:id/refresh`
- `adminList(filters)` → GET `/payments/admin`
- `adminUpdate(id, status)` → PATCH `/payments/admin/:id`

### UserService
- `me()` → GET `/users/me`
- `updateMe(data)` → PATCH `/users/me`
- `list(filters)` → GET `/users/admin`
- `create(data)` → POST `/users/admin`
- `update(id, data)` → PATCH `/users/admin/:id`
- `delete(id)` → DELETE `/users/admin/:id`

## Interceptors

### AuthInterceptor
- Inject `Authorization: Bearer <token>` ke semua request
- Skip untuk `/auth/login` dan `/auth/register`
- Source: `AuthService.getToken()` (localStorage)

### ErrorInterceptor
- Jika response 401 (dan bukan request `/auth/*`) → redirect `/login?redirect=<currentUrl>`

## Shared Components

### `<app-status-badge [status]="string">`
- Render `<span class="badge text-bg-{color}">STATUS</span>`
- Color mapping:
  - PENDING → warning (yellow)
  - ACTIVE / PAID / ONGOING → success (green)
  - CHECKED_IN / UPCOMING → info (blue)
  - EXPIRED / FAILED / CANCELLED / DEACTIVATED → danger (red)
  - DRAFT / PAST → secondary (gray)

### `<app-pagination [meta]="{page, totalPages, total}" (pageChange)="loadPage($event)">`
- Render nav.pagination Bootstrap
- Tampilkan maksimal 5 halaman di tengah
- Disabled state untuk Previous/Next di batas

## Environment Variables

### environment.ts (dev)
```ts
apiBaseUrl: 'http://localhost:3000/api'
uploadBaseUrl: 'http://localhost:3000'
```

### environment.prod.ts
```ts
apiBaseUrl: 'https://tiket-api.onrender.com/api'  // [GANTI SESUAI DEPLOY]
uploadBaseUrl: 'https://tiket-api.onrender.com'
```

## Fitur yang Sudah Ada

| Fitur | Status |
|-------|--------|
| Login / Register form | ✅ |
| Landing — list event UPCOMING | ✅ |
| Event detail — list class + buy + snapUrl | ✅ |
| My tickets — list + PENDING + pay now + refresh | ✅ |
| Payment history — list + refresh | ✅ |
| Profile — view + edit name/avatar | ✅ |
| 403 / 404 page | ✅ |
| Auth guard + interceptor | ✅ |
| Admin event CRUD | ❌ (folder empty) |
| Admin user management | ❌ (folder empty) |
| Admin dashboard (event, ticket, payment) | ❌ (folder empty) |
| QR scan verify ticket (staff) | ❌ |
| Dark mode | ❌ |
| Toast / notification | ❌ |
| Loading skeleton | ❌ |

## Known Issues

1. **Glob warning** `app.routes.ts:5` — `import('./features/${path}/feature.routes')` tidak match — perlu fix path
2. **Bundle size** — initial bundle 592 kB (exceeds 500 kB budget) — perlu code-splitting atau exclude unused
3. **CORS** — frontend dev di `:4200`, backend di `:3000` — pastikan backend CORS mengizinkan `http://localhost:4200`
4. **features/events, admin, users masih empty** — tidak ada component di dalamnya
5. **`/events` route** — landing link ke `/events` tapi tidak ada route untuk list semua event di dashboard user
