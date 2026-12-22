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

interface StatItem {
  label: string;
  value: string;
  sub: string;
  color: string;
  initial: string;
}

interface EventStatusItem {
  status: string;
  count: number;
  pct: number;
  color: string;
}

interface TicketRow {
  id: number;
  code: string;
  eventName: string;
  className: string;
  buyerName: string;
  amount: number;
  status: string;
  createdAt: string;
}

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, StatusBadgeComponent],
  selector: 'app-admin-dashboard',
  template: `
    <div class="admin-page">

      <!-- Sidebar -->
      <aside class="admin-sidebar">
        <div class="admin-sidebar-header">
          <div class="admin-sidebar-logo">R</div>
          <div class="admin-sidebar-brand">RVN<span style="font-weight:300;opacity:0.55">·TICKET</span></div>
        </div>

        <nav class="admin-sidebar-nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <span class="nav-icon">▦</span> Dashboard
          </a>
          <a routerLink="/admin/events" routerLinkActive="active">
            <span class="nav-icon">▣</span> Events
          </a>
          <a routerLink="/admin/tickets" routerLinkActive="active">
            <span class="nav-icon">▤</span> Tickets
          </a>
          <a routerLink="/admin/users" routerLinkActive="active">
            <span class="nav-icon">◉</span> Users
          </a>
          <a routerLink="/admin/payments" routerLinkActive="active">
            <span class="nav-icon">▢</span> Payments
          </a>
          <a routerLink="/admin/content" routerLinkActive="active">
            <span class="nav-icon">✎</span> Content
          </a>
          <a routerLink="/admin/settings" routerLinkActive="active">
            <span class="nav-icon">⚙</span> Settings
          </a>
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

      <!-- Main -->
      <main class="admin-main">
        <div class="admin-header">
          <div>
            <h1 class="admin-title">Dashboard</h1>
            <p class="admin-sub">Live overview of your ticketing operations</p>
          </div>
          @if (user; as u) {
            <div class="admin-header-user">
              <span class="admin-header-badge">{{ u.role }}</span>
              <span class="admin-header-name">{{ u.name }}</span>
            </div>
          }
        </div>

        <!-- KPI Row -->
        <div class="admin-stats">
          @for (stat of stats; track stat.label) {
            <div class="admin-stat-card">
              <div [style.background]="stat.color + '18'" [style.color]="stat.color" class="admin-stat-icon-dynamic">
                {{ stat.initial }}
              </div>
              <div class="admin-stat-body">
                <p class="admin-stat-value">{{ stat.value }}</p>
                <p class="admin-stat-label">{{ stat.label }}</p>
                <p class="admin-stat-sub">{{ stat.sub }}</p>
              </div>
            </div>
          }
        </div>

        <!-- Two-column layout -->
        <div class="admin-dash-grid">

          <!-- LEFT: Event status breakdown -->
          <div class="admin-dash-col admin-dash-col--wide">

            <div class="admin-panel">
              <div class="admin-panel-header">
                <div class="admin-panel-header-row">
                  <h3 class="admin-panel-title">Event Status</h3>
                  <span class="admin-panel-meta">{{ eventsCount }} total</span>
                </div>
              </div>
              <div class="admin-panel-body">
                @if (eventStatusBreakdown.length > 0) {
                  <!-- Stacked bar -->
                  <div class="status-bar">
                    @for (item of eventStatusBreakdown; track item.status) {
                      <div
                        class="status-bar-seg"
                        [style.width]="item.pct + '%'"
                        [style.background]="item.color"
                        [title]="item.status + ': ' + item.count">
                      </div>
                    }
                  </div>
                  <!-- Legend -->
                  <div class="status-legend">
                    @for (item of eventStatusBreakdown; track item.status) {
                      <div class="status-legend-item">
                        <span class="status-dot" [style.background]="item.color"></span>
                        <span class="status-legend-label">{{ item.status | lowercase }}</span>
                        <span class="status-legend-count">{{ item.count }}</span>
                        <span class="status-legend-pct">{{ item.pct }}%</span>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="admin-empty">No events yet. Create one to get started.</div>
                }
              </div>
            </div>

            <!-- Recent tickets table -->
            <div class="admin-panel">
              <div class="admin-panel-header">
                <div class="admin-panel-header-row">
                  <h3 class="admin-panel-title">Recent Tickets</h3>
                  <a routerLink="/admin/tickets" class="admin-panel-link">View all →</a>
                </div>
              </div>
              @if (recentTickets.length > 0) {
                <div class="admin-table-wrap">
                  <table class="admin-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Event / Class</th>
                        <th>Buyer</th>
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
                          <td class="table-sub">{{ t.buyerName }}</td>
                          <td class="text-right mono">Rp {{ t.amount | number }}</td>
                          <td><app-status-badge [status]="t.status"></app-status-badge></td>
                          <td class="text-right table-sub">{{ t.createdAt | date: 'short' }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              } @else {
                <div class="admin-panel-body">
                  <div class="admin-empty">No tickets sold yet.</div>
                </div>
              }
            </div>

          </div>

          <!-- RIGHT column -->
          <div class="admin-dash-col">

            <!-- Payment health -->
            <div class="admin-panel">
              <div class="admin-panel-header">
                <div class="admin-panel-header-row">
                  <h3 class="admin-panel-title">Payment Health</h3>
                  <span class="admin-panel-meta">{{ paidPayments }} paid · {{ pendingPayments }} pending</span>
                </div>
              </div>
              <div class="admin-panel-body">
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
                  <div class="admin-empty">No payments recorded.</div>
                }
              </div>
            </div>

            <!-- Top events by revenue -->
            <div class="admin-panel">
              <div class="admin-panel-header">
                <div class="admin-panel-header-row">
                  <h3 class="admin-panel-title">Top Events</h3>
                  <span class="admin-panel-meta">by revenue</span>
                </div>
              </div>
              <div class="admin-panel-body">
                @if (topEvents.length > 0) {
                  <div class="top-events-list">
                    @for (ev of topEvents; track ev.id; let i = $index) {
                      <div class="top-event-row">
                        <span class="top-event-rank">{{ i + 1 }}</span>
                        <div class="top-event-info">
                          <p class="top-event-title">{{ ev.title }}</p>
                          <p class="top-event-meta">{{ ev.ticketCount }} tickets sold</p>
                        </div>
                        <div class="top-event-right">
                          <p class="top-event-revenue">Rp {{ ev.revenue | number }}</p>
                          <div class="top-event-bar">
                            <div class="top-event-bar-fill" [style.width]="ev.barPct + '%'"></div>
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="admin-empty">No revenue data yet.</div>
                }
              </div>
            </div>

            <!-- Recent users -->
            <div class="admin-panel">
              <div class="admin-panel-header">
                <div class="admin-panel-header-row">
                  <h3 class="admin-panel-title">Recent Users</h3>
                  <a routerLink="/admin/users" class="admin-panel-link">Manage →</a>
                </div>
              </div>
              <div class="admin-panel-body">
                @if (recentUsers.length > 0) {
                  <div class="recent-users-list">
                    @for (u of recentUsers; track u.id) {
                      <div class="recent-user-row">
                        <div class="recent-user-avatar">{{ u.name?.charAt(0).toUpperCase() }}</div>
                        <div class="recent-user-info">
                          <p class="recent-user-name">{{ u.name }}</p>
                          <p class="recent-user-email">{{ u.email }}</p>
                        </div>
                        <div class="recent-user-meta">
                          <app-status-badge [status]="u.role"></app-status-badge>
                          <span class="recent-user-date">{{ u.createdAt | date: 'short' }}</span>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="admin-empty">No users yet.</div>
                }
              </div>
            </div>

          </div>

        </div>
      </main>

    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  user: User | null = null;

  // KPI
  eventsCount = 0;
  usersCount = 0;
  ticketsCount = 0;
  totalRevenue = 0;
  paidPayments = 0;
  pendingPayments = 0;
  pendingCount = 0;
  activeTickets = 0;

  // Event status breakdown
  eventStatusBreakdown: EventStatusItem[] = [];

  // Payment breakdown
  paymentBreakdown: EventStatusItem[] = [];

  // Top events by revenue
  topEvents: Array<{ id: number; title: string; revenue: number; ticketCount: number; barPct: number }> = [];

  // Recent tickets
  recentTickets: TicketRow[] = [];

  // Recent users
  recentUsers: UserRow[] = [];

  private authService = inject(AuthService);
  private userService = inject(UserService);
  private eventService = inject(EventService);
  private ticketService = inject(TicketService);
  private paymentService = inject(PaymentService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.loadData();
  }

  get stats(): StatItem[] {
    return [
      { label: 'Total Events',  value: String(this.eventsCount || '—'), sub: 'events managed',  color: '#c84b00', initial: 'E' },
      { label: 'Users',         value: String(this.usersCount || '—'), sub: 'registered users', color: '#6d28d9', initial: 'U' },
      { label: 'Tickets Sold',  value: String(this.ticketsCount || '—'), sub: `${this.activeTickets} active`, color: '#15803d', initial: 'T' },
      { label: 'Revenue',        value: 'Rp ' + (this.totalRevenue || 0).toLocaleString('id-ID'), sub: `${this.paidPayments} paid · ${this.pendingCount} pending`, color: '#c84b00', initial: '₹' },
    ];
  }

  private loadData(): void {
    // Events — get full list for status breakdown
    this.eventService.adminList(1, 100).subscribe({
      next: (res: any) => {
        this.eventsCount = res?.meta?.total ?? 0;
        const events = res?.data?.events || [];
        this.buildEventStatusBreakdown(events);
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('[Admin] events:', err),
    });

    // Users
    this.userService.list({ page: 1, perPage: 5 }).subscribe({
      next: (res: any) => {
        this.usersCount = res?.meta?.total ?? 0;
        this.recentUsers = (res?.data?.users || []).map((u: any) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          status: u.status,
          createdAt: u.createdAt,
        }));
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('[Admin] users:', err),
    });

    // Tickets — recent + counts
    this.ticketService.adminList({ page: 1, perPage: 5 }).subscribe({
      next: (res: any) => {
        this.ticketsCount = res?.meta?.total ?? 0;
        const tickets = res?.data?.tickets || [];
        this.activeTickets = tickets.filter((t: any) => t.status === 'ACTIVE').length;

        this.recentTickets = tickets.map((t: any) => ({
          id: t.id,
          code: t.code,
          eventName: t.eventClass?.event?.title || '—',
          className: t.eventClass?.name || '—',
          buyerName: t.user?.name || 'User #' + t.userId,
          amount: t.total || 0,
          status: t.status,
          createdAt: t.createdAt,
        }));

        // Build top events from all tickets we have
        this.buildTopEvents(tickets);
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('[Admin] tickets:', err),
    });

    // Payments — all paid for revenue + pending count
    this.paymentService.adminList({ page: 1, perPage: 100, status: 'PAID' }).subscribe({
      next: (res: any) => {
        const paid = res?.data?.payments || [];
        this.paidPayments = res?.meta?.total ?? paid.length;
        this.totalRevenue = paid.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('[Admin] paid payments:', err),
    });

    this.paymentService.adminList({ page: 1, perPage: 100, status: 'PENDING' }).subscribe({
      next: (res: any) => {
        this.pendingCount = res?.meta?.total ?? 0;
        this.pendingPayments = this.pendingCount;
        this.buildPaymentBreakdown();
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('[Admin] pending payments:', err),
    });
  }

  resolveUrl(path: string | null): string {
    if (!path) return '';
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return environment.uploadBaseUrl + path;
  }

  private buildEventStatusBreakdown(events: any[]): void {
    const counts: Record<string, number> = {};
    const statusColors: Record<string, string> = {
      DRAFT: '#8a8a8a',
      UPCOMING: '#c84b00',
      ONGOING: '#15803d',
      PAST: '#6d28d9',
      CANCELLED: '#dc2626',
    };
    const allStatuses = ['UPCOMING', 'ONGOING', 'PAST', 'DRAFT', 'CANCELLED'];

    events.forEach((ev) => {
      if (ev.status) counts[ev.status] = (counts[ev.status] || 0) + 1;
    });

    const total = Math.max(this.eventsCount, 1);
    this.eventStatusBreakdown = allStatuses
      .filter((s) => counts[s] > 0)
      .map((status) => ({
        status,
        count: counts[status],
        pct: Math.round((counts[status] / total) * 100),
        color: statusColors[status] || '#8a8a8a',
      }));
  }

  private buildTopEvents(tickets: any[]): void {
    const byEvent: Record<number, { title: string; revenue: number; ticketCount: number }> = {};
    tickets.forEach((t: any) => {
      const evId = t.eventClass?.event?.id;
      if (!evId) return;
      if (!byEvent[evId]) {
        byEvent[evId] = { title: t.eventClass?.event?.title || 'Unknown', revenue: 0, ticketCount: 0 };
      }
      byEvent[evId].revenue += t.total || 0;
      byEvent[evId].ticketCount += 1;
    });

    const maxRev = Math.max(...Object.values(byEvent).map((e) => e.revenue), 1);
    this.topEvents = Object.entries(byEvent)
      .map(([id, ev]) => ({
        id: Number(id),
        title: ev.title,
        revenue: ev.revenue,
        ticketCount: ev.ticketCount,
        barPct: Math.round((ev.revenue / maxRev) * 100),
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }

  private buildPaymentBreakdown(): void {
    const statuses: Array<{ status: string; count: number; color: string }> = [
      { status: 'PAID', count: this.paidPayments, color: '#15803d' },
      { status: 'PENDING', count: this.pendingCount, color: '#c84b00' },
    ].filter((s) => s.count > 0);

    const total = statuses.reduce((sum, s) => sum + s.count, 0) || 1;
    this.paymentBreakdown = statuses.map((s) => ({
      ...s,
      pct: Math.round((s.count / total) * 100),
    }));
  }

  logout(): void {
    this.authService.logout();
  }
}
