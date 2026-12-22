import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { EventService } from '../../core/services/event.service';
import { TicketService } from '../../core/services/ticket.service';
import { PaymentService } from '../../core/services/payment.service';
import { User } from '../../core/models/user.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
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
          <a routerLink="/admin/settings" routerLinkActive="active">
            <span class="nav-icon">⚙</span> Settings
          </a>
        </nav>

        <div class="admin-sidebar-footer">
          @if (user; as u) {
            <div class="admin-sidebar-user">
              <div class="admin-sidebar-avatar">{{ u.name?.charAt(0).toUpperCase() || 'U' }}</div>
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
            <p class="admin-sub">Overview of your ticketing system</p>
          </div>
          @if (user; as u) {
            <div class="admin-header-user">
              <span class="admin-header-badge">{{ u.role }}</span>
              <span class="admin-header-name">{{ u.name }}</span>
            </div>
          }
        </div>

        <!-- Stats -->
        <div class="admin-stats">
          <div class="admin-stat-card">
            <div class="admin-stat-icon admin-stat-icon--blue">E</div>
            <div>
              <p class="admin-stat-value">{{ eventsCount || '—' }}</p>
              <p class="admin-stat-label">Events</p>
            </div>
          </div>
          <div class="admin-stat-card">
            <div class="admin-stat-icon admin-stat-icon--purple">U</div>
            <div>
              <p class="admin-stat-value">{{ usersCount || '—' }}</p>
              <p class="admin-stat-label">Users</p>
            </div>
          </div>
          <div class="admin-stat-card">
            <div class="admin-stat-icon admin-stat-icon--green">T</div>
            <div>
              <p class="admin-stat-value">{{ ticketsCount || '—' }}</p>
              <p class="admin-stat-label">Tickets</p>
            </div>
          </div>
          <div class="admin-stat-card">
            <div class="admin-stat-icon admin-stat-icon--orange">₹</div>
            <div>
              <p class="admin-stat-value" style="font-size:1.125rem">{{ revenueStr }}</p>
              <p class="admin-stat-label">Revenue</p>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="admin-grid">
          <div class="admin-panel">
            <div class="admin-panel-header">
              <h3 class="admin-panel-title">Quick Actions</h3>
            </div>
            <div class="admin-quick-actions">
              <a routerLink="/admin/events" class="admin-action-card">
                <div class="admin-action-icon admin-action-icon--blue">▣</div>
                <div>
                  <p class="admin-action-title">Manage Events</p>
                  <p class="admin-action-desc">Create, update, or remove events</p>
                </div>
              </a>
              <a routerLink="/admin/tickets" class="admin-action-card">
                <div class="admin-action-icon admin-action-icon--green">▤</div>
                <div>
                  <p class="admin-action-title">View Tickets</p>
                  <p class="admin-action-desc">Track sales &amp; check-ins</p>
                </div>
              </a>
              <a routerLink="/admin/users" class="admin-action-card">
                <div class="admin-action-icon admin-action-icon--purple">◉</div>
                <div>
                  <p class="admin-action-title">Manage Users</p>
                  <p class="admin-action-desc">View &amp; manage accounts</p>
                </div>
              </a>
              <a routerLink="/admin/payments" class="admin-action-card">
                <div class="admin-action-icon admin-action-icon--orange">▢</div>
                <div>
                  <p class="admin-action-title">Payments</p>
                  <p class="admin-action-desc">Monitor transactions</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </main>

    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  user: User | null = null;
  eventsCount = 0;
  usersCount = 0;
  ticketsCount = 0;
  revenueStr = 'Rp 0';

  private authService = inject(AuthService);
  private userService = inject(UserService);
  private eventService = inject(EventService);
  private ticketService = inject(TicketService);
  private paymentService = inject(PaymentService);

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.loadData();
  }

  private loadData(): void {
    this.eventService.adminList(1, 1).subscribe({
      next: (res: any) => { this.eventsCount = res?.meta?.total ?? 0; },
      error: () => {}
    });
    this.userService.list({ page: 1, perPage: 1 }).subscribe({
      next: (res: any) => { this.usersCount = res?.meta?.total ?? 0; },
      error: () => {}
    });
    this.ticketService.adminList({ page: 1, perPage: 1 }).subscribe({
      next: (res: any) => { this.ticketsCount = res?.meta?.total ?? 0; },
      error: () => {}
    });
    this.paymentService.adminList({ page: 1, perPage: 1000, status: 'PAID' }).subscribe({
      next: (res: any) => {
        const paid = res?.data?.payments || [];
        const total = paid.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
        this.revenueStr = 'Rp ' + total.toLocaleString('id-ID');
      },
      error: () => {}
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
