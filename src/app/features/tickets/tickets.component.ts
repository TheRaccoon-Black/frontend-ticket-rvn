import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { TicketService } from '../../core/services/ticket.service';
import { PaymentService } from '../../core/services/payment.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { QrCodeComponent } from '../../shared/components/qrcode.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { FilterTabsComponent, FilterTab } from '../../shared/components/filter-tabs.component';
import { SpinnerComponent } from '../../shared/components/spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { Ticket, Payment } from '../../core/models/ticket.model';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CHECKED_IN', label: 'Checked In' },
  { key: 'EXPIRED', label: 'Expired' },
];

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent, PaginationComponent, QrCodeComponent, PageHeaderComponent, FilterTabsComponent, SpinnerComponent, EmptyStateComponent],
  selector: 'app-tickets',
  template: `
    <app-page-header title="My Tickets" subtitle="Your purchased tickets and purchase history" variant="user">
      <a routerLink="/events" class="user-btn user-btn--primary">+ Buy Tickets</a>
    </app-page-header>

    <!-- Filter Tabs -->
    <app-filter-tabs
      [tabs]="filterTabs.map((f) => ({ label: f.label, value: f.key }))"
      [active]="activeFilter"
      (selected)="setFilter($event)" />

    @if (loading) {
      <app-spinner />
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
  `,
})
export class TicketsComponent implements OnInit {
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
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loadTickets();
  }

  loadPage(p: number): void {
    this.page = p;
    this.loadTickets();
  }

  setFilter(key: string | number | null): void {
    this.activeFilter = (key ?? '') as string;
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

}
