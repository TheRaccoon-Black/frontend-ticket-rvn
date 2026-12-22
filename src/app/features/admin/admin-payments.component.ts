import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, NgStyle } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Payment, PaymentStatus } from '../../core/models/payment.model';
import { User } from '../../core/models/user.model';
import { AdminService } from '../../core/services/admin.service';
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

@Component({
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, RouterLinkActive, NgStyle],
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
            <p class="admin-sub">{{ payments.length }} payment(s)</p>
          </div>
        </div>

        @if (loading) {
          <div class="app-spinner"></div>
        } @else {
          <div class="admin-filter-row">
            <select class="admin-filter-select" [value]="statusFilter" (change)="onFilterChange($event)">
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="FAILED">Failed</option>
              <option value="EXPIRED">Expired</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          @if (filtered.length === 0) {
            <div class="admin-empty">No payments found.</div>
          } @else {
            <div class="payments-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Event</th>
                    <th>Class</th>
                    <th>User</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of filtered; track p.id) {
                    <tr (click)="openDetail(p)" style="cursor:pointer">
                      <td class="mono" style="font-weight:600">{{ p.invoiceNumber }}</td>
                      <td class="mono">IDR {{ p.amount.toLocaleString('id-ID') }}</td>
                      <td class="table-sub">{{ p.method }}</td>
                      <td>
                        <span class="status-badge" [ngStyle]="{ color: getStatusColor(p.status) }">
                          {{ getStatusLabel(p.status) }}
                        </span>
                      </td>
                      <td class="table-primary" style="font-size:0.875rem">{{ p.event?.title || '—' }}</td>
                      <td class="table-sub" style="font-size:0.8125rem">{{ p.eventClass?.name || '—' }}</td>
                      <td class="table-sub" style="font-size:0.8125rem">{{ p.user?.email || '—' }}</td>
                      <td class="table-sub mono" style="font-size:0.8125rem">{{ p.createdAt | date:'medium' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
      </main>
    </div>

    @if (showDetailModal; as p) {
      <div class="modal-overlay" (click)="closeDetail()" role="dialog">
        <div class="modal-panel" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">Payment Details — {{ p.invoiceNumber }}</h3>
            <button class="modal-close" (click)="closeDetail()" aria-label="Close">✕</button>
          </div>
          <div class="modal-body">
            <div class="pay-detail-grid">
              <div class="pay-detail-field">
                <span class="pay-detail-label">Amount</span>
                <span class="pay-detail-value mono">IDR {{ p.amount.toLocaleString('id-ID') }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Status</span>
                <span class="status-badge" [ngStyle]="{ color: getStatusColor(p.status) }">{{ getStatusLabel(p.status) }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Method</span>
                <span class="pay-detail-value">{{ p.method }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Order ID</span>
                <span class="pay-detail-value mono" style="font-size:0.75rem">{{ p.orderId }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Event</span>
                <span class="pay-detail-value">{{ p.event?.title || '—' }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Class</span>
                <span class="pay-detail-value">{{ p.eventClass?.name || '—' }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">User</span>
                <span class="pay-detail-value mono" style="font-size:0.8125rem">{{ p.user?.email || '—' }}</span>
              </div>
              <div class="pay-detail-field">
                <span class="pay-detail-label">Created</span>
                <span class="pay-detail-value">{{ p.createdAt | date:'medium' }}</span>
              </div>
            </div>
            @if (p.status === 'PAID') {
              <div class="pay-status-ok">✅ Payment confirmed — ticket has been issued</div>
            }
            @if (p.status === 'EXPIRED') {
              <div class="pay-status-expired">⌛ Payment window expired — ticket not issued</div>
            }
            @if (p.status === 'CANCELLED') {
              <div class="pay-status-cancelled">✖ Payment was cancelled by the user</div>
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
  statusFilter = 'ALL';

  private adminService = inject(AdminService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.adminService.getPayments().subscribe({
      next: (data: Payment[]) => {
        this.payments = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  getStatusLabel(status: PaymentStatus): string {
    return STATUS_LABELS[status];
  }

  getStatusColor(status: PaymentStatus): string {
    return STATUS_COLORS[status];
  }

  get filtered(): Payment[] {
    if (this.statusFilter === 'ALL') return this.payments;
    return this.payments.filter(p => p.status === this.statusFilter);
  }

  onFilterChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.statusFilter = select.value;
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

  logout(): void {
    this.authService.logout();
  }

  resolveUrl(path: string | null): string {
    if (!path) return '';
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return environment.uploadBaseUrl + path;
  }
}
