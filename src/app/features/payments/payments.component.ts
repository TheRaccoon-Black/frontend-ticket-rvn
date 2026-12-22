import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { PaymentService } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { Payment } from '../../core/models/ticket.model';
import { User } from '../../core/models/user.model';
import { environment } from '../../../environments/environment';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'PAID', label: 'Paid' },
  { key: 'EXPIRED', label: 'Expired' },
];

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, StatusBadgeComponent, PaginationComponent],
  selector: 'app-payments',
  template: `
    <div class="user-page">

      <!-- Sidebar -->
      <aside class="user-sidebar">
        <div class="user-sidebar-header">
          <div class="user-sidebar-logo">R</div>
          <div class="user-sidebar-brand">RVN<span style="font-weight:300;opacity:0.55">·TICKET</span></div>
        </div>

        <nav class="user-sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <span class="nav-icon">▦</span> Dashboard
          </a>
          <a routerLink="/profile" routerLinkActive="active">
            <span class="nav-icon">◉</span> Profile
          </a>
          <a routerLink="/tickets" routerLinkActive="active">
            <span class="nav-icon">▤</span> My Tickets
          </a>
          <a routerLink="/payments" routerLinkActive="active">
            <span class="nav-icon">▢</span> Payments
          </a>
          <a routerLink="/browse" routerLinkActive="active">
            <span class="nav-icon">▣</span> Browse Events
          </a>
        </nav>

        <div class="user-sidebar-footer">
          @if (user; as u) {
            <div class="user-sidebar-user">
              @if (u.avatar) {
                <img class="user-sidebar-avatar" [src]="resolveUrl(u.avatar)" alt="{{ u.name }} avatar">
              } @else {
                <div class="user-sidebar-avatar">{{ u.name?.charAt(0).toUpperCase() || 'U' }}</div>
              }
              <div>
                <div class="user-sidebar-name">{{ u.name }}</div>
                <div class="user-sidebar-role">{{ u.email }}</div>
              </div>
            </div>
          }
          <button class="user-sidebar-logout" (click)="logout()">Logout</button>
        </div>
      </aside>

      <!-- Main -->
      <main class="user-main">
        <div class="user-header">
          <div>
            <h1 class="user-title">Payment History</h1>
            <p class="user-sub">All your payment transactions</p>
          </div>
          <div class="user-header-actions">
            <a routerLink="/browse" class="user-btn user-btn--primary">+ Browse Events</a>
          </div>
        </div>

        <!-- Filter Tabs -->
        <div class="ticket-filter-tabs">
          @for (f of filterTabs; track f.key) {
            <button
              class="ticket-filter-tab"
              [class.ticket-filter-tab--active]="activeFilter === f.key"
              (click)="setFilter(f.key)"
            >{{ f.label }}</button>
          }
        </div>

        @if (loading) {
          <div class="user-loading">
            <div class="user-spinner"></div>
            <p class="user-loading-text">Loading payments…</p>
          </div>
        } @else if (payments.length === 0) {
          <div class="user-empty">No payments yet. <a routerLink="/browse">Browse events →</a></div>
        } @else {
          <div class="app-table-wrap">
            <table class="app-table">
              <thead>
                <tr>
                  <th>Order Ref</th>
                  <th class="text-right">Amount</th>
                  <th>Status</th>
                  <th class="text-right">Created</th>
                  <th class="text-right">Paid</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (p of payments; track p.id) {
                  <tr>
                    <td class="mono">{{ p.orderRef | slice:0:12 }}…</td>
                    <td class="text-right bold">Rp {{ p.amount | number }}</td>
                    <td><app-status-badge [status]="p.status"></app-status-badge></td>
                    <td class="text-right muted">{{ p.createdAt | date: 'short' }}</td>
                    <td class="text-right muted">{{ p.paidAt ? (p.paidAt | date: 'short') : '—' }}</td>
                    <td class="text-right">
                      @if (p.status === 'PENDING' && p.snapUrl) {
                        <a [href]="p.snapUrl" target="_blank" class="app-btn app-btn--amber" style="padding:0.375rem 0.75rem;font-size:0.75rem">Pay</a>
                      }
                      @if (p.status === 'PENDING') {
                        <button class="app-btn app-btn--ghost" style="padding:0.375rem 0.75rem;font-size:0.75rem;margin-left:0.375rem" (click)="refresh(p)">Refresh</button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <app-pagination [meta]="meta" (pageChange)="loadPage($event)"></app-pagination>
        }
      </main>
    </div>
  `,
})
export class PaymentsComponent implements OnInit {
  user: User | null = null;
  payments: Payment[] = [];
  meta = { page: 1, perPage: 10, total: 0, totalPages: 1 };
  loading = true;
  activeFilter = '';
  filterTabs = FILTERS;
  private page = 1;

  private paymentService = inject(PaymentService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.authService.me().subscribe({
      next: (res: any) => {
        const u = res?.data?.user ?? res?.user ?? res;
        if (u && this.authService.hasToken()) {
          this.user = u;
          this.cdr.detectChanges();
        }
      },
      error: () => {},
    });
    this.loadPage(this.page);
  }

  setFilter(key: string): void {
    this.activeFilter = key;
    this.page = 1;
    this.loadPage(this.page);
  }

  loadPage(p: number): void {
    this.page = p;
    this.loading = true;
    const filters: any = { page: p, perPage: 10 };
    if (this.activeFilter) filters.status = this.activeFilter;
    this.paymentService.listMine(filters).subscribe({
      next: (res: any) => {
        this.payments = res?.data?.payments || [];
        this.meta = res?.meta || this.meta;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  refresh(p: Payment): void {
    this.paymentService.refresh(p.id).subscribe({
      next: (res) => {
        if (res.data?.refreshed) this.loadPage(this.page);
      },
    });
  }

  resolveUrl(url: string | null): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${environment.apiBaseUrl.replace(/\/api$/, '')}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  logout(): void {
    this.authService.logout();
  }
}
