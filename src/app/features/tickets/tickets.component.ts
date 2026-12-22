import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketService } from '../../core/services/ticket.service';
import { PaymentService } from '../../core/services/payment.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { Ticket, Payment } from '../../core/models/ticket.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent, PaginationComponent],
  selector: 'app-tickets',
  template: `
    <div class="app-page">

      <div class="app-page-header">
        <div>
          <h1 class="app-page-title">My Tickets</h1>
          <p class="app-page-sub">Your purchased tickets and purchase history</p>
        </div>
        <a routerLink="/events" class="app-btn app-btn--primary">+ Buy Tickets</a>
      </div>

      @if (loading) {
        <div class="app-spinner"></div>
      } @else if (tickets.length === 0) {
        <div class="app-empty">No tickets yet. Buy one from an event page.</div>
      } @else {
        <div class="app-grid-3">
          @for (ticket of tickets; track ticket.id) {
            <div class="ticket-card">
              <div class="ticket-card-head">
                <div>
                  <h5 class="ticket-card-title">{{ ticket.eventClass?.name || 'Ticket' }}</h5>
                </div>
                <app-status-badge [status]="ticket.status"></app-status-badge>
              </div>

              @if (ticket.eventClass?.event) {
                <p class="ticket-card-meta">
                  {{ ticket.eventClass.event.title }} · {{ ticket.eventClass.event.eventDate | date: 'mediumDate' }}
                </p>
              }

              <div class="ticket-card-info">
                <span>Code: </span><code>{{ ticket.code }}</code>
                <br>
                <span>Price: </span><strong>Rp {{ ticket.total | number }}</strong>
              </div>

              <div class="ticket-card-actions">
                @if (ticket.status === 'PENDING' && payment) {
                  <button class="app-btn app-btn--amber" style="width:100%" (click)="payNow()">Pay Now</button>
                  <button class="app-btn app-btn--ghost" style="width:100%" (click)="refreshPayment()">Refresh Status</button>
                } @else if (ticket.status === 'ACTIVE') {
                  <button class="app-btn app-btn--ghost" style="width:100%" (click)="downloadTicket()">Download Ticket</button>
                }
              </div>
            </div>
          }
        </div>
        <app-pagination [meta]="meta" (pageChange)="loadPage($event)"></app-pagination>
      }
    </div>
  `,
})
export class TicketsComponent implements OnInit {
  tickets: Ticket[] = [];
  payment: Payment | null = null;
  meta = { page: 1, perPage: 10, total: 0, totalPages: 1 };
  loading = true;
  private page = 1;

  private ticketService = inject(TicketService);
  private paymentService = inject(PaymentService);

  ngOnInit(): void {
    this.loadTickets();
  }

  loadPage(p: number): void {
    this.page = p;
    this.loadTickets();
  }

  private loadTickets(): void {
    this.loading = true;
    this.ticketService.listMine({ page: this.page, perPage: 9 }).subscribe({
      next: (res) => {
        this.tickets = res.data?.tickets || [];
        this.meta = res.meta || this.meta;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  payNow(): void {
    if (this.payment?.snapUrl) window.open(this.payment.snapUrl, '_blank');
  }

  refreshPayment(): void {
    if (this.payment) {
      this.paymentService.refresh(this.payment.id).subscribe({
        next: (res) => {
          if (res.data?.payment?.status === 'PAID') {
            this.loadTickets();
            alert('Payment confirmed! Your tickets are now active.');
          }
        },
      });
    }
  }

  downloadTicket(): void {
    alert('Ticket download not yet implemented.');
  }
}
