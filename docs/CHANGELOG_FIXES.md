# CHANGELOG_FIXES — Frontend (Angular)

Catatan perbaikan bug yang TERVERIFIKASI.
Paling atas = terbaru.

<!-- ENTRI BARU DI BAWAH BARIS INI -->

### Fix #1 — Struktur Initial Angular + Wire-up Core

| | |
|---|---|
| Tanggal | 2026-12-18 |
| File | `frontend/src/app/core/**`, `frontend/src/app/features/**`, `frontend/src/app/shared/**`, `frontend/src/app/pages/**`, `frontend/src/app/app.routes.ts`, `frontend/src/app/app.config.ts`, `frontend/src/styles.scss`, `frontend/src/main.ts` |
| Masalah | Struktur Angular kosong (fresh `ng new`), belum ada service, guard, interceptor, atau component fitur. |
| Akar | Setup awal — project baru dibuat. |
| Fix | (1) Install: `@angular/material`, `@angular/cdk`, `@ng-bootstrap/ng-bootstrap`, `bootstrap`, `bootstrap-icons`, `@ngrx/store`, `@ngrx/effects`. (2) `core/services/`: AuthService (localStorage token + user), UserService, EventService, TicketService, PaymentService. (3) `core/interceptors/`: AuthInterceptor (inject Bearer token, skip untuk /auth), ErrorInterceptor (401 → redirect /login). (4) `core/guards/auth.guard.ts`: AuthGuard (canActivate + canActivateChild, role check via route.data.role). (5) `core/models/`: user.model.ts, event.model.ts, ticket.model.ts (include Payment + TicketPurchaseResponse). (6) `shared/components/`: StatusBadgeComponent (badge per status), PaginationComponent, NotFoundComponent, UnauthorizedComponent. (7) `features/`: auth (login + register), landing (event list), tickets (list + buy + pay now + refresh), payments (history + refresh), profile (edit user). (8) `pages/detail/event-detail.component.ts`: detail event + ticket class + buy + snapUrl. (9) `app.routes.ts`: lazy-load per feature, AuthGuard untuk /profile, /tickets, /payments, /admin. (10) `styles.scss`: import Bootstrap CSS + Bootstrap Icons. (11) `environments/`: environment.ts (dev localhost:3000), environment.prod.ts (Render). |
| Verifikasi | Build sukses (`npm run build` tanpa error). Dev server jalan di `localhost:4200`. Halaman kosong (belum test end-to-end dengan backend live). `features/events/` dan `features/admin/` masih empty. |
| Pelajaran | Angular 17+ interceptor harus function-based (`HttpInterceptorFn`), bukan class-based (`HttpInterceptor` interface). `withInterceptorsFromConfig` tidak ada di Angular 22 — sudah dihapus. `RouterStateUrl` tidak tersedia di Angular 22 `CanLoad` — sudah dihapus dari guard. |
| Log Keyword | `angular init` · `auth interceptor` · `status badge` �� `event detail` · `bootstrap` |
| Deploy | Belum di-deploy (struktur awal, belum ada fitur lengkap) |
