import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { EventService } from '../../core/services/event.service';
import { TicketService } from '../../core/services/ticket.service';
import { PaymentService } from '../../core/services/payment.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { User } from '../../core/models/user.model';
import { environment } from '../../../environments/environment';

interface DashboardStats {
  totalTickets: number;
  activeTickets: number;
  pendingPayments: number;
  paidTotal: number;
}

interface RecentTicket {
  id: number;
  code: string;
  eventName: string;
  className: string;
  amount: number;
  status: string;
  createdAt: string;
}

interface RecentPayment {
  id: number;
  orderRef: string;
  amount: number;
  status: string;
  createdAt: string;
  snapUrl: string | null;
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, StatusBadgeComponent],
  selector: 'app-dashboard',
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
            <h1 class="user-title">Hello, {{ user?.name?.split(' ')[0] || 'there' }} 👋</h1>
            <p class="user-sub">Here's what's happening with your account</p>
          </div>
          <div class="user-header-actions">
            <a routerLink="/events" class="user-btn user-btn--primary">+ Browse Events</a>
          </div>
        </div>

        <!-- KPI Row -->
        <div class="user-stats">
          <div class="user-stat-card">
            <div class="user-stat-icon" style="background:#3b82f618;color:#3b82f6">▤</div>
            <div class="user-stat-body">
              <p class="user-stat-value">{{ stats.totalTickets }}</p>
              <p class="user-stat-label">Total Tickets</p>
            </div>
          </div>
          <div class="user-stat-card">
            <div class="user-stat-icon" style="background:#10b98118;color:#10b981">✓</div>
            <div class="user-stat-body">
              <p class="user-stat-value">{{ stats.activeTickets }}</p>
              <p class="user-stat-label">Active Tickets</p>
            </div>
          </div>
          <div class="user-stat-card">
            <div class="user-stat-icon" style="background:#f59e0b18;color:#f59e0b">⏳</div>
            <div class="user-stat-body">
              <p class="user-stat-value">{{ stats.pendingPayments }}</p>
              <p class="user-stat-label">Pending Payments</p>
            </div>
          </div>
          <div class="user-stat-card">
            <div class="user-stat-icon" style="background:#8b5cf618;color:#8b5cf6">₹</div>
            <div class="user-stat-body">
              <p class="user-stat-value">Rp {{ stats.paidTotal | number }}</p>
              <p class="user-stat-label">Total Paid</p>
            </div>
          </div>
        </div>

        <!-- Two-column layout -->
        <div class="user-dash-grid">

          <!-- LEFT: Recent tickets -->
          <div class="user-dash-col user-dash-col--wide">

            <div class="user-panel">
              <div class="user-panel-header">
                <div class="user-panel-header-row">
                  <h3 class="user-panel-title">Recent Tickets</h3>
                  <a routerLink="/tickets" class="user-panel-link">View all →</a>
                </div>
              </div>
              @if (recentTickets.length > 0) {
                <div class="user-table-wrap">
                  <table class="user-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Event / Class</th>
                        <th class="text-right">Amount</th>
                        <th>Status</th>
                        <th class="text-right">Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (t of recentTickets; track t.id) {
                        <tr>
                          <td class="mono">{{ t.code }}</td>
                          <td>
                            <span class="table-primary">{{ t.eventName }}</span>
                            <span class="table-sub">{{ t.className }}</span>
                          </td>
                          <td class="text-right mono">Rp {{ t.amount | number }}</td>
                          <td><app-status-badge [status]="t.status"></app-status-badge></td>
                          <td class="text-right table-sub">{{ t.createdAt | date: 'short' }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              } @else {
                <div class="user-panel-body">
                  <div class="user-empty">No tickets yet. <a routerLink="/events">Browse events →</a></div>
                </div>
              }
            </div>

            <!-- Upcoming event highlights -->
            <div class="user-panel">
              <div class="user-panel-header">
                <div class="user-panel-header-row">
                  <h3 class="user-panel-title">Upcoming Events</h3>
                  <a routerLink="/events" class="user-panel-link">See all →</a>
                </div>
              </div>
              @if (upcomingEvents.length > 0) {
                <div class="upcoming-list">
                  @for (ev of upcomingEvents; track ev.id) {
                    <a [routerLink]="['/events', ev.slug]" class="upcoming-item">
                      @if (ev.coverImage) {
                        <img class="upcoming-thumb" [src]="resolveUrl(ev.coverImage)" alt="{{ ev.title }}">
                      } @else {
                        <div class="upcoming-thumb upcoming-thumb--empty"></div>
                      }
                      <div class="upcoming-info">
                        <p class="upcoming-title">{{ ev.title }}</p>
                        <p class="upcoming-meta">
                          {{ ev.eventDate | date: 'mediumDate' }}
                          @if (ev.venue) { · {{ ev.venue }} }
                        </p>
                      </div>
                      <span class="upcoming-arrow">→</span>
                    </a>
                  }
                </div>
              } @else {
                <div class="user-panel-body">
                  <div class="user-empty">No upcoming events found.</div>
                </div>
              }
            </div>

          </div>

          <!-- RIGHT column -->
          <div class="user-dash-col">

            <!-- Payment health -->
            <div class="user-panel">
              <div class="user-panel-header">
                <div class="user-panel-header-row">
                  <h3 class="user-panel-title">Payment Health</h3>
                </div>
              </div>
              <div class="user-panel-body">
                @if (paymentBreakdown.length > 0) {
                  <div class="status-bar">
                    @for (item of paymentBreakdown; track item.status) {
                      <div
                        class="status-bar-seg"
                        [style.width]="item.pct + '%'"
                        [style.background]="item.color">
                      </div>
                    }
                  </div>
                  <div class="payment-health-list">
                    @for (item of paymentBreakdown; track item.status) {
                      <div class="payment-health-item">
                        <span class="status-dot" [style.background]="item.color"></span>
                        <span class="payment-health-label">{{ item.status | lowercase }}</span>
                        <span class="payment-health-count">{{ item.count }}</span>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="user-empty">No payments yet.</div>
                }
              </div>
            </div>

            <!-- Recent payments -->
            <div class="user-panel">
              <div class="user-panel-header">
                <div class="user-panel-header-row">
                  <h3 class="user-panel-title">Recent Payments</h3>
                  <a routerLink="/payments" class="user-panel-link">View all →</a>
                </div>
              </div>
              @if (recentPayments.length > 0) {
                <div class="user-panel-body">
                  @for (p of recentPayments; track p.id) {
                    <div class="recent-payment-row">
                      <div class="recent-payment-info">
                        <p class="recent-payment-ref">{{ p.orderRef | slice:0:12 }}…</p>
                        <p class="recent-payment-date">{{ p.createdAt | date: 'short' }}</p>
                      </div>
                      <div class="recent-payment-right">
                        <p class="recent-payment-amount">Rp {{ p.amount | number }}</p>
                        <app-status-badge [status]="p.status"></app-status-badge>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="user-panel-body">
                  <div class="user-empty">No payments yet.</div>
                </div>
              }
            </div>

            <!-- Profile quick -->
            <div class="user-panel">
              <div class="user-panel-header">
                <div class="user-panel-header-row">
                  <h3 class="user-panel-title">Profile</h3>
                  <a routerLink="/profile" class="user-panel-link">Edit →</a>
                </div>
              </div>
              <div class="user-panel-body">
                @if (user; as u) {
                  <div class="profile-quick">
                    @if (u.avatar) {
                      <img class="profile-quick-avatar" [src]="resolveUrl(u.avatar)" alt="{{ u.name }}">
                    } @else {
                      <div class="profile-quick-avatar profile-quick-avatar--initials">{{ u.name?.charAt(0).toUpperCase() }}</div>
                    }
                    <div>
                      <p class="profile-quick-name">{{ u.name }}</p>
                      <p class="profile-quick-email">{{ u.email }}</p>
                    </div>
                  </div>
                }
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  user: User | null = null;
  loading = true;

  stats: DashboardStats = {
    totalTickets: 0,
    activeTickets: 0,
    pendingPayments: 0,
    paidTotal: 0,
  };

  recentTickets: RecentTicket[] = [];
  recentPayments: RecentPayment[] = [];
  upcomingEvents: any[] = [];
  paymentBreakdown: { status: string; count: number; pct: number; color: string }[] = [];

  private authService = inject(AuthService);
  private userService = inject(UserService);
  private ticketService = inject(TicketService);
  private paymentService = inject(PaymentService);
  private eventService = inject(EventService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    console.log('[DASHBOARD] getCurrentUser:', this.user ? JSON.stringify({name: this.user.name, avatar: this.user.avatar, keys: Object.keys(this.user)}) : 'NULL');
    console.log('[DASHBOARD] hasToken:', this.authService.hasToken());
    this.authService.me().subscribe({
      next: (res: any) => {
        console.log('[DASHBOARD] me() response:', JSON.stringify(res));
        const u = res?.data?.user ?? res?.user ?? res;
        if (u && this.authService.hasToken()) {
          this.user = u;
        }
        console.log('[DASHBOARD] user after me():', JSON.stringify(this.user));
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[DASHBOARD] me() error:', err);
        this.cdr.detectChanges();
      },
    });
    this.loadAll();
  }

  private loadAll(): void {
    this.loadTickets();
    this.loadPayments();
    this.loadUpcomingEvents();
  }

  private loadTickets(): void {
    this.ticketService.listMine({ page: 1, perPage: 5 }).subscribe({
      next: (res: any) => {
        const tickets = res.data?.tickets || [];
        this.recentTickets = tickets.map((t: any) => ({
          id: t.id,
          code: t.code,
          eventName: t.eventClass?.event?.title || 'Unknown Event',
          className: t.eventClass?.name || '',
          amount: t.total,
          status: t.status,
          createdAt: t.createdAt,
        }));
        this.stats.totalTickets = res.meta?.total ?? tickets.length;
        this.stats.activeTickets = tickets.filter((t: any) => t.status === 'ACTIVE').length;
        this.cdr.detectChanges();
      },
      error: () => this.cdr.detectChanges(),
    });
  }

  private loadPayments(): void {
    this.paymentService.listMine({ page: 1, perPage: 5 }).subscribe({
      next: (res: any) => {
        const payments = res.data?.payments || [];
        this.recentPayments = payments.map((p: any) => ({
          id: p.id,
          orderRef: p.orderRef,
          amount: p.amount,
          status: p.status,
          createdAt: p.createdAt,
          snapUrl: p.snapUrl,
        }));

        // Stats
        this.stats.pendingPayments = payments.filter((p: any) => p.status === 'PENDING').length;
        this.stats.paidTotal = payments
          .filter((p: any) => p.status === 'PAID')
          .reduce((sum: number, p: any) => sum + p.amount, 0);

        // Breakdown
        const counts: Record<string, number> = {};
        payments.forEach((p: any) => { counts[p.status] = (counts[p.status] || 0) + 1; });
        const total = Object.values(counts).reduce((a: number, b: number) => a + b, 0) || 1;
        const colorMap: Record<string, string> = {
          PAID: '#10b981', PENDING: '#f59e0b', EXPIRED: '#ef4444', CANCELLED: '#9ca3af',
        };
        this.paymentBreakdown = Object.entries(counts).map(([status, count]) => ({
          status, count,
          pct: Math.round((count / total) * 100),
          color: colorMap[status] || '#6b7280',
        }));

        this.cdr.detectChanges();
      },
      error: () => this.cdr.detectChanges(),
    });
  }

  private loadUpcomingEvents(): void {
    this.eventService.list({ status: 'UPCOMING', perPage: 4 }).subscribe({
      next: (events: any[]) => {
        this.upcomingEvents = events.slice(0, 4);
        this.cdr.detectChanges();
      },
      error: () => this.cdr.detectChanges(),
    });
  }

  resolveUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${environment.apiBaseUrl.replace(/\/api$/, '')}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  logout(): void {
    this.authService.logout();
  }
}
