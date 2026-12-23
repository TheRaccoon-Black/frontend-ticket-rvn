import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TicketService } from '../../core/services/ticket.service';
import { PaymentService } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { QrCodeComponent } from '../../shared/components/qrcode.component';
import { Ticket, Payment } from '../../core/models/ticket.model';
import { User } from '../../core/models/user.model';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CHECKED_IN', label: 'Checked In' },
  { key: 'EXPIRED', label: 'Expired' },
];

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, StatusBadgeComponent, PaginationComponent, QrCodeComponent],
  selector: 'app-tickets',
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
            <h1 class="user-title">My Tickets</h1>
            <p class="user-sub">Your purchased tickets and purchase history</p>
          </div>
          <div class="user-header-actions">
            <a routerLink="/events" class="user-btn user-btn--primary">+ Buy Tickets</a>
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
          <div class="user-spinner"></div>
        } @else if (tickets.length === 0) {
          <div class="ticket-empty">
            @if (activeFilter === '') {
              <p class="ticket-empty-title">No tickets yet</p>
              <p class="ticket-empty-sub">Buy one from an event page to get started.</p>
              <a routerLink="/events" class="user-btn user-btn--primary">Browse Events</a>
            } @else {
              <p class="ticket-empty-title">No {{ activeFilterLabel() }} tickets</p>
              <p class="ticket-empty-sub">Try a different filter or check back later.</p>
              <button class="user-btn user-btn--ghost" (click)="setFilter('')">Show All</button>
            }
          </div>
        } @else {
          <div class="ticket-list">
            @for (ticket of tickets; track ticket.id) {
              <div class="ticket-pass" [class.ticket-pass--active]="ticket.status === 'ACTIVE'">
                <!-- Left: Event info -->
                <div class="ticket-pass-left">
                  <div class="ticket-pass-event">
                    @if (ticket.eventClass?.event; as ev) {
                      <h3 class="ticket-pass-title">{{ ev.title }}</h3>
                      <p class="ticket-pass-class">{{ ticket.eventClass?.name }}</p>
                      @if (ev.venue) {
                        <p class="ticket-pass-venue">📍 {{ ev.venue }}</p>
                      }
                      <p class="ticket-pass-date">🗓 {{ ev.eventDate | date: 'EEEE, MMMM d, y · HH:mm' }}</p>
                    }
                  </div>

                  <div class="ticket-pass-details">
                    <div class="ticket-pass-detail-item">
                      <span class="ticket-pass-label">Purchased</span>
                      <span class="ticket-pass-value">{{ ticket.createdAt | date: 'MMM d, y' }}</span>
                    </div>
                    <div class="ticket-pass-detail-item">
                      <span class="ticket-pass-label">Price</span>
                      <span class="ticket-pass-value">Rp {{ ticket.total | number }}</span>
                    </div>
                  </div>
                </div>

                <!-- QR: immediately left of the perforation -->
                <div class="ticket-pass-qr" [attr.aria-label]="'QR code for ticket ' + ticket.code">
                  <app-qrcode [data]="ticket.code" [size]="88"></app-qrcode>
                </div>

                <!-- Perforation -->
                <div class="ticket-pass-perf">
                  <div class="ticket-pass-perf-notch"></div>
                </div>

                <!-- Right: Code + status -->
                <div class="ticket-pass-right">
                  <div class="ticket-pass-code-area">
                    <span class="ticket-pass-label">Ticket Code</span>
                    <div class="ticket-pass-code-box">
                      <span class="ticket-pass-code">{{ ticket.code }}</span>
                    </div>
                    <button
                      class="ticket-pass-copy"
                      (click)="copyCode(ticket.code)"
                      [attr.aria-label]="'Copy ticket code ' + ticket.code"
                    >
                      @if (copiedCode === ticket.code) {
                        ✓ Copied
                      } @else {
                        Copy
                      }
                    </button>
                  </div>

                  <div class="ticket-pass-status-area">
                    <app-status-badge [status]="ticket.status"></app-status-badge>
                  </div>

                  <!-- Actions -->
                  <div class="ticket-pass-actions">
                    @if (ticket.status === 'PENDING') {
                      <button class="user-btn user-btn--amber" (click)="refreshPayment(ticket)">Refresh Payment</button>
                      <button class="user-btn user-btn--ghost" (click)="downloadTicket(ticket)" [disabled]="downloadingId === ticket.id">
                        {{ downloadingId === ticket.id ? 'Downloading…' : 'Download' }}
                      </button>
                    } @else if (ticket.status === 'ACTIVE') {
                      <button class="user-btn user-btn--ghost" (click)="downloadTicket(ticket)" [disabled]="downloadingId === ticket.id">
                        {{ downloadingId === ticket.id ? 'Downloading…' : 'Download Ticket' }}
                      </button>
                    } @else if (ticket.status === 'CHECKED_IN' && ticket.checkedInAt) {
                      <p class="ticket-pass-checked">Checked in · {{ ticket.checkedInAt | date: 'MMM d, y · HH:mm' }}</p>
                    } @else if (ticket.status === 'EXPIRED') {
                      <p class="ticket-pass-expired-note">This ticket has expired</p>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
          <app-pagination [meta]="meta" (pageChange)="loadPage($event)"></app-pagination>
        }
      </main>
    </div>
  `,
})
export class TicketsComponent implements OnInit {
  user: User | null = null;
  tickets: Ticket[] = [];
  meta = { page: 1, perPage: 10, total: 0, totalPages: 1 };
  loading = true;
  activeFilter = '';
  filterTabs = FILTERS;
  copiedCode: string | null = null;
  downloadingId: number | null = null;
  private page = 1;
  private copyTimer: any = null;

  private ticketService = inject(TicketService);
  private paymentService = inject(PaymentService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    console.log('[TICKETS] getCurrentUser:', this.user ? JSON.stringify({name: this.user.name, avatar: this.user.avatar, keys: Object.keys(this.user)}) : 'NULL');
    console.log('[TICKETS] hasToken:', this.authService.hasToken());
    this.authService.me().subscribe({
      next: (res: any) => {
        console.log('[TICKETS] me() response:', JSON.stringify(res));
        const u = res?.data?.user ?? res?.user ?? res;
        if (u && this.authService.hasToken()) {
          this.user = u;
        }
        console.log('[TICKETS] user after me():', JSON.stringify(this.user));
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[TICKETS] me() error:', err);
        this.cdr.detectChanges();
      },
    });
    this.loadTickets();
  }

  loadPage(p: number): void {
    this.page = p;
    this.loadTickets();
  }

  setFilter(key: string): void {
    this.activeFilter = key;
    this.page = 1;
    this.loadTickets();
  }

  activeFilterLabel(): string {
    return this.filterTabs.find((f) => f.key === this.activeFilter)?.label || 'All';
  }

  private loadTickets(): void {
    this.loading = true;
    const filters: any = { page: this.page, perPage: 10 };
    if (this.activeFilter) filters.status = this.activeFilter;
    this.ticketService.listMine(filters).subscribe({
      next: (res: any) => {
        this.tickets = res.data?.tickets || [];
        this.meta = res.meta || this.meta;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  refreshPayment(ticket: Ticket): void {
    this.paymentService.listMine({ page: 1, perPage: 1 }).subscribe({
      next: (res: any) => {
        const payments: Payment[] = res.data?.payments || [];
        const pending = payments.find((p) => p.ticketIds?.includes(ticket.id));
        if (pending && pending.status === 'PENDING') {
          this.paymentService.refresh(pending.id).subscribe({
            next: (refreshRes: any) => {
              if (refreshRes.data?.payment?.status === 'PAID') {
                this.loadTickets();
              }
            },
          });
        }
      },
      error: () => {},
    });
  }

  copyCode(code: string): void {
    navigator.clipboard?.writeText(code).then(() => {
      this.copiedCode = code;
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => (this.copiedCode = null), 2000);
    });
  }

  downloadTicket(ticket: Ticket): void {
    if (this.downloadingId !== null) return;
    this.downloadingId = ticket.id;
    this.ticketService.download(ticket.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tiket-${ticket.code}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        this.downloadingId = null;
      },
      error: () => {
        this.downloadingId = null;
        alert('Failed to download ticket. Please try again.');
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
