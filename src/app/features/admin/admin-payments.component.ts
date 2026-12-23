import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, NgStyle } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Payment, PaymentStatus } from '../../core/models/payment.model';
import { User } from '../../core/models/user.model';
import { PaymentService } from '../../core/services/payment.service';
import { environment } from '../../../environments/environment';

const STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  EXPIRED: 'Expired',
  CANCELLED: 'Cancelled',
};

const STATUS_COLORS: Record<PaymentStatus, string> = {
  PENDING: '#f59e0b',
  PAID: '#10b981',
  FAILED: '#ef4444',
  EXPIRED: '#6b7280',
  CANCELLED: '#f87171',
};

const STATUS_BG: Record<PaymentStatus, string> = {
  PENDING: '#f59e0b14',
  PAID: '#10b98114',
  FAILED: '#ef444414',
  EXPIRED: '#6b728014',
  CANCELLED: '#f8717114',
};

const PER_PAGE = 20;

type SortKey = 'createdAt' | 'amount' | 'status' | 'orderRef';
interface PageNum { label: string; isDots: boolean; value: number; }

@Component({
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, RouterLinkActive, NgStyle, FormsModule],
  selector: 'app-admin-payments',
  template: `
    <div class="admin-page">
      <aside class="admin-sidebar">
        <div class="admin-sidebar-header">
          <div class="admin-sidebar-logo">R</div>
          <div class="admin-sidebar-brand">RVN<span style="font-weight:300;opacity:0.55">·TICKET</span></div>
        </div>
        <nav class="admin-sidebar-nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}"><span class="nav-icon">▦</span> Dashboard</a>
          <a routerLink="/admin/events" routerLinkActive="active"><span class="nav-icon">▣</span> Events</a>
          <a routerLink="/admin/tickets" routerLinkActive="active"><span class="nav-icon">▤</span> Tickets</a>
          <a routerLink="/admin/users" routerLinkActive="active"><span class="nav-icon">◉</span> Users</a>
          <a routerLink="/admin/payments" routerLinkActive="active"><span class="nav-icon">▢</span> Payments</a>
          <a routerLink="/admin/content" routerLinkActive="active"><span class="nav-icon">✎</span> Content</a>
          <a routerLink="/admin/settings" routerLinkActive="active"><span class="nav-icon">⚙</span> Settings</a>
        </nav>
        <div class="admin-sidebar-footer">
          @if (user; as u) {
            <div class="admin-sidebar-user">
              @if (u.avatar) {
                <img class="admin-sidebar-avatar" [src]="resolveUrl(u.avatar)" alt="{{ u.name }} avatar">
              } @else {
                <div class="admin-sidebar-avatar">{{ u.name?.charAt(0).toUpperCase() || 'U' }}</div>
              }
              <div>
                <div class="admin-sidebar-name">{{ u.name }}</div>
                <div class="admin-sidebar-role">{{ u.role }}</div>
              </div>
            </div>
          }
          <button class="admin-sidebar-logout" (click)="logout()">Logout</button>
        </div>
      </aside>

      <main class="admin-main">
        <div class="admin-header">
          <div>
            <h1 class="admin-title">Payments</h1>
            <p class="admin-sub">All transaction records across the platform</p>
          </div>
          <button class="app-btn app-btn--ghost" (click)="reload()" style="margin-left:auto;align-self:center;font-size:0.8125rem">↻ Refresh</button>
        </div>

        @if (loading) {
          <div class="app-spinner"></div>
        } @else {
          <!-- ═══════════ STAT CARDS ═══════════ -->
          <div class="admin-stats" style="grid-template-columns:repeat(5,1fr)">
            <div class="admin-stat-card">
              <div class="admin-stat-icon-dynamic" style="background:#c84b0018;color:#c84b00">₹</div>
              <div class="admin-stat-body">
                <p class="admin-stat-value">{{ formatRupiah(totalRevenue) }}</p>
                <p class="admin-stat-label">Total Revenue</p>
                <p class="admin-stat-sub">{{ paidCount }} paid</p>
              </div>
            </div>
            <div class="admin-stat-card">
              <div class="admin-stat-icon-dynamic" style="background:#f59e0b18;color:#f59e0b">◷</div>
              <div class="admin-stat-body">
                <p class="admin-stat-value">{{ pendingCount }}</p>
                <p class="admin-stat-label">Pending</p>
                <p class="admin-stat-sub">awaiting payment</p>
              </div>
            </div>
            <div class="admin-stat-card">
              <div class="admin-stat-icon-dynamic" style="background:#10b98118;color:#10b981">✓</div>
              <div class="admin-stat-body">
                <p class="admin-stat-value">{{ paidCount }}</p>
                <p class="admin-stat-label">Paid</p>
                <p class="admin-stat-sub">confirmed</p>
              </div>
            </div>
            <div class="admin-stat-card">
              <div class="admin-stat-icon-dynamic" style="background:#ef444418;color:#ef4444">✗</div>
              <div class="admin-stat-body">
                <p class="admin-stat-value">{{ failedCount }}</p>
                <p class="admin-stat-label">Failed / Expired</p>
                <p class="admin-stat-sub">unsuccessful</p>
              </div>
            </div>
            <div class="admin-stat-card">
              <div class="admin-stat-icon-dynamic" style="background:#6366f118;color:#6366f1">≡</div>
              <div class="admin-stat-body">
                <p class="admin-stat-value">{{ payments.length }}</p>
                <p class="admin-stat-label">Total Orders</p>
                <p class="admin-stat-sub">all transactions</p>
              </div>
            </div>
          </div>

          <!-- ═══════════ FILTER BAR ═══════════ -->
          <div class="pay-filter-bar">
            <!-- Status chips -->
            <div class="pay-filter-chips">
              <button class="pay-filter-chip" [class.pay-filter-chip--active]="statusFilter === 'ALL'" (click)="setFilter('ALL')">
                All <span class="pay-filter-chip-count">{{ payments.length }}</span>
              </button>
              @for (s of filterStatuses; track s) {
                <button
                  class="pay-filter-chip"
                  [class.pay-filter-chip--active]="statusFilter === s"
                  [style.border-color]="statusFilter === s ? statusColors[s] : ''"
                  [style.color]="statusFilter === s ? statusColors[s] : ''"
                  (click)="setFilter(s)">
                  {{ s | lowercase }}
                  <span class="pay-filter-chip-count" [style.color]="statusFilter === s ? statusColors[s] : ''">{{ countByStatus(s) }}</span>
                </button>
              }
            </div>
            <!-- Search + sort -->
            <div class="pay-search-row">
              <input class="pay-search-input" type="text" placeholder="Search order ref, email, event…" [ngModel]="searchQuery" (ngModelChange)="onSearch($event)" />
              <select class="pay-sort-select" [ngModel]="sortKey" (ngModelChange)="onSort($event)">
                <option value="createdAt">Newest first</option>
                <option value="createdAt_asc">Oldest first</option>
                <option value="amount">Highest amount</option>
                <option value="amount_asc">Lowest amount</option>
                <option value="orderRef">Order A–Z</option>
              </select>
            </div>
          </div>

          <!-- ═══════════ TABLE ═══════════ -->
          @if (paged.length === 0) {
            <div class="admin-empty">
              <span style="font-size:2rem;display:block;margin-bottom:0.5rem">🔍</span>
              No payments found.
            </div>
          } @else {
            <div class="payments-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th style="width:32px">#</th>
                    <th>Order Ref</th>
                    <th>Event / Class</th>
                    <th style="text-align:center">Tickets</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Customer</th>
                    <th>Created</th>
                    <th style="width:40px"></th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of paged; let i = $index; track p.id) {
                    <tr (click)="openDetail(p)" class="pay-table-row" [style.background]="rowHover ? '#f8f9fb' : ''">
                      <td class="table-sub mono" style="font-size:0.75rem">{{ (page - 1) * perPage + i + 1 }}</td>
                      <td class="mono" style="font-weight:600;font-size:0.8125rem" title="{{ p.orderRef }}">{{ orderRefShort(p.orderRef) }}</td>
                      <td>
                        <div class="pay-event-cell">
                          <span class="table-primary" style="font-size:0.875rem">{{ getEventTitle(p) }}</span>
                          @if (getClassName(p) !== '—') {
                            <span class="table-sub" style="font-size:0.75rem">{{ getClassName(p) }}</span>
                          }
                        </div>
                      </td>
                      <td style="text-align:center">
                        <span class="pay-ticket-count-badge">{{ p.tickets?.length ?? 0 }}</span>
                      </td>
                      <td class="mono" style="font-weight:700;font-size:0.875rem;color:#1f2937">{{ formatRupiah(p.amount) }}</td>
                      <td>
                        <span class="pay-status-badge" [ngStyle]="{ color: getStatusColor(p.status), borderColor: getStatusColor(p.status) + '44', background: statusBg[p.status] }">
                          <span class="pay-status-dot" [style.background]="getStatusColor(p.status)"></span>
                          {{ getStatusLabel(p.status) }}
                        </span>
                      </td>
                      <td>
                        <div class="pay-user-cell">
                          <div class="pay-user-avatar">{{ getUserInitial(p) }}</div>
                          <div>
                            <div class="table-primary" style="font-size:0.8125rem">{{ p.user?.name || '—' }}</div>
                            <div class="table-sub" style="font-size:0.7rem">{{ p.user?.email || '—' }}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div class="mono" style="font-size:0.75rem;font-weight:500">{{ p.createdAt | date:'d MMM yyyy' }}</div>
                        <div class="table-sub mono" style="font-size:0.7rem">{{ p.createdAt | date:'HH:mm' }}</div>
                      </td>
                      <td style="text-align:center"><span style="color:#9ca3af;font-size:0.875rem">›</span></td>
                    </tr>
                  }
                </tbody>
              </table>

              <!-- Pagination -->
              <div class="pay-pagination">
                <button class="pay-page-btn" [disabled]="page === 1" (click)="goToPage(page - 1)">← Prev</button>
                <div class="pay-page-numbers">
                  @for (pn of getPageNumbers(); track pn.label) {
                    @if (pn.isDots) {
                      <span class="pay-page-dots">…</span>
                    } @else {
                      <button class="pay-page-num" [class.pay-page-num--active]="pn.value === page" (click)="goToPage(pn.value)">{{ pn.label }}</button>
                    }
                  }
                </div>
                <span class="pay-page-info">{{ filtered.length }} results</span>
                <button class="pay-page-btn" [disabled]="page >= totalPages" (click)="goToPage(page + 1)">Next →</button>
              </div>
            </div>
          }
        }
      </main>
    </div>

    <!-- ═══════════════════════════════════ DETAIL MODAL ═══════════════════════════════ -->
    @if (showDetailModal; as p) {
      <div class="modal-overlay" (click)="closeDetail()" role="dialog">
        <div class="modal-panel" (click)="$event.stopPropagation()" style="max-width:560px">

          <!-- Modal header with status strip -->
          <div class="modal-header" [style.background]="statusBg[p.status] + 'cc'">
            <div style="display:flex;align-items:center;gap:0.75rem">
              <div class="pay-modal-status-icon" [style.background]="getStatusColor(p.status)" [style.color]="'white'">
                @if (p.status === 'PAID') { ✓ }
                @if (p.status === 'PENDING') { ◷ }
                @if (p.status === 'FAILED') { ✗ }
                @if (p.status === 'EXPIRED') { ⌛ }
                @if (p.status === 'CANCELLED') { ✕ }
              </div>
              <div>
                <h3 class="modal-title" style="font-size:1rem">Payment — {{ getStatusLabel(p.status) }}</h3>
                <span class="mono" style="font-size:0.7rem;opacity:0.7">{{ p.orderRef }}</span>
              </div>
            </div>
            <button class="modal-close" (click)="closeDetail()" aria-label="Close">✕</button>
          </div>

          <div class="modal-body" style="max-height:65vh;overflow-y:auto">

            <!-- Amount hero -->
            <div class="pay-hero-amount" [style.background]="statusBg[p.status]">
              <span class="pay-hero-label">Total Charged</span>
              <span class="pay-hero-value" [style.color]="getStatusColor(p.status)">{{ formatRupiah(p.amount) }}</span>
              <span class="pay-hero-sub">{{ p.tickets?.length ?? 0 }} ticket(s) · {{ getEventTitle(p) }}</span>
            </div>

            <!-- Status banner -->
            @if (p.status === 'PAID') {
              <div class="pay-banner pay-banner--success">
                <strong>Payment confirmed</strong> — {{ p.tickets?.length || 0 }} ticket(s) activated at {{ p.paidAt | date:'short' }}
              </div>
            }
            @if (p.status === 'EXPIRED') {
              <div class="pay-banner pay-banner--warning">
                <strong>Payment expired</strong> — window lapsed at {{ p.expiredAt | date:'short' }}, capacity released
              </div>
            }
            @if (p.status === 'CANCELLED') {
              <div class="pay-banner pay-banner--danger">Payment was cancelled by the user</div>
            }
            @if (p.status === 'FAILED') {
              <div class="pay-banner pay-banner--danger"><strong>Payment failed</strong> — user did not complete the transaction</div>
            }

            <!-- Detail grid -->
            <div class="pay-detail-grid">
              <div class="pay-detail-field">
                <span class="pay-detail-label">Order Reference</span>
                <span class="pay-detail-value mono" style="font-size:0.8125rem">{{ p.orderRef }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Created</span>
                <span class="pay-detail-value">{{ p.createdAt | date:'EEEE, d MMM yyyy HH:mm' }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Event</span>
                <span class="pay-detail-value">{{ getEventTitle(p) }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Class</span>
                <span class="pay-detail-value">{{ getClassName(p) }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Customer</span>
                <div class="pay-user-cell" style="margin-top:0.25rem">
                  <div class="pay-user-avatar">{{ getUserInitial(p) }}</div>
                  <div>
                    <div style="font-size:0.875rem;font-weight:500;color:#1f2937">{{ p.user?.name || '—' }}</div>
                    <div class="table-sub" style="font-size:0.75rem">{{ p.user?.email || '—' }}</div>
                  </div>
                </div>
              </div>
              @if (p.paidAt) {
                <div class="pay-detail-field">
                  <span class="pay-detail-label">Paid At</span>
                  <span class="pay-detail-value mono" style="color:#10b981;font-weight:600">{{ p.paidAt | date:'medium' }}</span>
                </div>
              }
              @if (p.expiredAt) {
                <div class="pay-detail-field">
                  <span class="pay-detail-label">Expired At</span>
                  <span class="pay-detail-value mono" style="color:#6b7280;font-weight:600">{{ p.expiredAt | date:'medium' }}</span>
                </div>
              }
            </div>

            <!-- Tickets breakdown -->
            @if (p.tickets?.length) {
              <div class="pay-tickets-section">
                <div class="pay-section-title">Tickets Breakdown</div>
                <div class="pay-tickets-list">
                  @for (t of p.tickets; let ti = $index; track t.id) {
                    <div class="pay-ticket-item">
                      <div class="pay-ticket-main">
                        <span class="mono pay-ticket-code">{{ t.code }}</span>
                        <span class="pay-ticket-class">{{ t.eventClass?.name || '—' }}</span>
                      </div>
                      <div class="pay-ticket-right">
                        <span class="pay-ticket-price">{{ formatRupiah(t.total) }}</span>
                        <span class="pay-ticket-status" [ngStyle]="{ color: t.status === 'ACTIVE' ? '#10b981' : t.status === 'EXPIRED' ? '#6b7280' : '#ef4444' }">
                          {{ t.status }}
                        </span>
                      </div>
                    </div>
                  }
                </div>
                <!-- Subtotal -->
                <div class="pay-subtotal-row">
                  <span>Tickets: {{ p.tickets.length }}</span>
                  <span class="mono" style="font-weight:700">{{ formatRupiah(ticketSubtotal(p)) }}</span>
                </div>
              </div>
            }

            <!-- Timeline -->
            <div class="pay-timeline">
              <div class="pay-section-title">Timeline</div>
              <div class="pay-timeline-list">
                <div class="pay-timeline-item">
                  <span class="pay-timeline-dot pay-timeline-dot--done"></span>
                  <div>
                    <div style="font-size:0.8125rem;font-weight:500">Order created</div>
                    <div class="mono" style="font-size:0.7rem;color:#6b7280">{{ p.createdAt | date:'d MMM yyyy HH:mm:ss' }}</div>
                  </div>
                </div>
                @if (p.paidAt) {
                  <div class="pay-timeline-item">
                    <span class="pay-timeline-dot pay-timeline-dot--paid"></span>
                    <div>
                      <div style="font-size:0.8125rem;font-weight:500;color:#10b981">Payment confirmed</div>
                      <div class="mono" style="font-size:0.7rem;color:#6b7280">{{ p.paidAt | date:'d MMM yyyy HH:mm:ss' }}</div>
                    </div>
                  </div>
                }
                @if (p.expiredAt) {
                  <div class="pay-timeline-item">
                    <span class="pay-timeline-dot pay-timeline-dot--expired"></span>
                    <div>
                      <div style="font-size:0.8125rem;font-weight:500;color:#6b7280">Payment expired</div>
                      <div class="mono" style="font-size:0.7rem;color:#6b7280">{{ p.expiredAt | date:'d MMM yyyy HH:mm:ss' }}</div>
                    </div>
                  </div>
                }
                @if (p.status === 'FAILED') {
                  <div class="pay-timeline-item">
                    <span class="pay-timeline-dot pay-timeline-dot--failed"></span>
                    <div>
                      <div style="font-size:0.8125rem;font-weight:500;color:#ef4444">Payment failed</div>
                      <div class="mono" style="font-size:0.7rem;color:#6b7280">{{ p.updatedAt | date:'d MMM yyyy HH:mm:ss' }}</div>
                    </div>
                  </div>
                }
                @if (p.status === 'CANCELLED') {
                  <div class="pay-timeline-item">
                    <span class="pay-timeline-dot pay-timeline-dot--cancelled"></span>
                    <div>
                      <div style="font-size:0.8125rem;font-weight:500;color:#f87171">Payment cancelled</div>
                      <div class="mono" style="font-size:0.7rem;color:#6b7280">{{ p.updatedAt | date:'d MMM yyyy HH:mm:ss' }}</div>
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Admin actions for PENDING -->
            @if (p.status === 'PENDING') {
              <div class="pay-admin-actions">
                <p class="pay-admin-hint">Manually update this payment (PENDING only):</p>
                <div class="pay-admin-btns">
                  <button class="app-btn app-btn--primary" [disabled]="verifying" (click)="verifyPayment(p)">
                    {{ verifying ? 'Verifying…' : '✓ Mark as Paid' }}
                  </button>
                  <button class="app-btn app-btn--ghost" (click)="markExpired(p)" [disabled]="verifying">⌛ Mark Expired</button>
                </div>
              </div>
            }
          </div>

          <div class="modal-footer">
            <button class="app-btn app-btn--ghost" (click)="closeDetail()">Close</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AdminPaymentsComponent implements OnInit {
  user: User | null = null;
  loading = true;
  payments: Payment[] = [];
  showDetailModal: Payment | null = null;

  statusFilter: string = 'ALL';
  searchQuery = '';
  sortKey = 'createdAt';
  page = 1;
  verifying = false;
  rowHover = false;

  filterStatuses: string[] = ['PENDING', 'PAID', 'FAILED', 'EXPIRED', 'CANCELLED'];
  statusColors: Record<string, string> = STATUS_COLORS;
  statusBg: Record<string, string> = STATUS_BG;
  perPage = PER_PAGE;

  private paymentService = inject(PaymentService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  // ── Computed ──────────────────────────────────────────
  get totalRevenue(): number {
    return this.payments.filter(p => p.status === 'PAID').reduce((s, p) => s + p.amount, 0);
  }
  get paidCount(): number { return this.payments.filter(p => p.status === 'PAID').length; }
  get pendingCount(): number { return this.payments.filter(p => p.status === 'PENDING').length; }
  get failedCount(): number {
    return this.payments.filter(p => p.status === 'FAILED' || p.status === 'EXPIRED' || p.status === 'CANCELLED').length;
  }
  get totalPages(): number { return Math.max(1, Math.ceil(this.filtered.length / PER_PAGE)); }

  get filtered(): Payment[] {
    let list = this.payments;
    if (this.statusFilter !== 'ALL') list = list.filter(p => p.status === this.statusFilter);
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(p =>
        p.orderRef.toLowerCase().includes(q) ||
        (p.user?.email || '').toLowerCase().includes(q) ||
        (p.user?.name || '').toLowerCase().includes(q) ||
        this.getEventTitle(p).toLowerCase().includes(q) ||
        this.getClassName(p).toLowerCase().includes(q)
      );
    }
    return this.sortList(list);
  }

  get paged(): Payment[] {
    const start = (this.page - 1) * PER_PAGE;
    return this.filtered.slice(start, start + PER_PAGE);
  }

  getPageNumbers(): PageNum[] {
    const total = this.totalPages;
    const cur = this.page;
    if (total <= 7) return Array.from({ length: total }, (_, i) => ({ label: String(i + 1), isDots: false, value: i + 1 }));
    const pages: PageNum[] = [{ label: '1', isDots: false, value: 1 }];
    if (cur > 3) pages.push({ label: '…', isDots: true, value: 0 });
    for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) {
      pages.push({ label: String(i), isDots: false, value: i });
    }
    if (cur < total - 2) pages.push({ label: '…', isDots: true, value: 0 });
    pages.push({ label: String(total), isDots: false, value: total });
    return pages;
  }

  // ── Lifecycle ─────────────────────────────────────────
  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.reload();
  }

  // ── Data helpers ──────────────────────────────────────
  getStatusLabel(status: PaymentStatus): string { return STATUS_LABELS[status]; }
  getStatusColor(status: PaymentStatus): string { return STATUS_COLORS[status]; }
  getEventTitle(p: Payment): string { return p.tickets?.[0]?.eventClass?.event?.title || '—'; }
  getClassName(p: Payment): string { return p.tickets?.[0]?.eventClass?.name || '—'; }
  getUserInitial(p: Payment): string { return (p.user?.name || 'U').charAt(0).toUpperCase(); }
  orderRefShort(ref: string): string { return ref.length > 14 ? ref.slice(0, 14) + '…' : ref; }
  formatRupiah(amount: number): string { return 'IDR ' + amount.toLocaleString('id-ID'); }
  ticketSubtotal(p: Payment): number { return (p.tickets || []).reduce((s, t) => s + t.total, 0); }
  countByStatus(status: string): number {
    return this.payments.filter(p => p.status === status).length;
  }

  private sortList(list: Payment[]): Payment[] {
    const key = this.sortKey;
    const asc = key.endsWith('_asc');
    const field = asc ? key.slice(0, -4) : key;
    const sorted = [...list].sort((a, b) => {
      if (field === 'amount') return asc ? a.amount - b.amount : b.amount - a.amount;
      if (field === 'orderRef') return asc ? a.orderRef.localeCompare(b.orderRef) : b.orderRef.localeCompare(a.orderRef);
      if (field === 'status') return a.status.localeCompare(b.status);
      return asc
        ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return sorted;
  }

  // ── Actions ───────────────────────────────────────────
  setFilter(status: string): void {
    this.statusFilter = status;
    this.page = 1;
    this.cdr.detectChanges();
  }

  onSearch(q: string): void {
    this.searchQuery = q;
    this.page = 1;
    this.cdr.detectChanges();
  }

  onSort(key: string): void {
    this.sortKey = key;
    this.page = 1;
    this.cdr.detectChanges();
  }

  goToPage(p: number): void {
    this.page = p;
    this.cdr.detectChanges();
  }

  openDetail(p: Payment): void {
    this.showDetailModal = p;
    this.cdr.detectChanges();
  }

  closeDetail(): void {
    this.showDetailModal = null;
    this.cdr.detectChanges();
  }

  verifyPayment(p: Payment): void {
    this.verifying = true;
    this.paymentService.adminUpdate(p.id, 'PAID').subscribe({
      next: () => {
        this.verifying = false;
        this.showDetailModal = null;
        this.reload();
      },
      error: () => {
        this.verifying = false;
        this.cdr.detectChanges();
      },
    });
  }

  markExpired(p: Payment): void {
    this.verifying = true;
    this.paymentService.adminUpdate(p.id, 'EXPIRED').subscribe({
      next: () => {
        this.verifying = false;
        this.showDetailModal = null;
        this.reload();
      },
      error: () => {
        this.verifying = false;
        this.cdr.detectChanges();
      },
    });
  }

  reload(): void {
    this.loading = true;
    this.paymentService.adminList({ page: 1, perPage: 100 }).subscribe({
      next: (res: any) => {
        this.payments = res?.data?.payments || res?.data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  logout(): void { this.authService.logout(); }

  resolveUrl(path: string | null): string {
    if (!path) return '';
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return environment.uploadBaseUrl + path;
  }
}
