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
    <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h3>My Tickets</h3>
        <a routerLink="/events" class="btn btn-outline-primary btn-sm">+ Buy Tickets</a>
      </div>

      @if (loading) {
        <div class="text-center py-5"><div class="spinner-border"></div></div>
      } @else if (tickets.length === 0) {
        <div class="alert alert-info">No tickets yet.</div>
      } @else {
        <div class="row g-3">
          @for (ticket of tickets; track ticket.id) {
            <div class="col-md-6 col-lg-4">
              <div class="card shadow-sm h-100">
                <div class="card-body">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <h5 class="mb-0">{{ ticket.eventClass?.name || 'Ticket' }}</h5>
                    <app-status-badge [status]="ticket.status"></app-status-badge>
                  </div>
                  @if (ticket.eventClass?.event) {
                    <p class="text-muted small mb-1">
                      {{ ticket.eventClass.event.title }} · {{ ticket.eventClass.event.eventDate | date: 'mediumDate' }}
                    </p>
                  }
                  <p class="mb-2">
                    <strong>Code:</strong> <code>{{ ticket.code }}</code>
                    <br>
                    <strong>Price:</strong> Rp {{ ticket.total | number }}
                  </p>
                  @if (ticket.status === 'PENDING' && payment) {
                    <button class="btn btn-sm btn-warning w-100 mb-2" (click)="payNow()">
                      Pay Now
                    </button>
                    <button class="btn btn-sm btn-outline-secondary w-100" (click)="refreshPayment()">
                      Refresh Status
                    </button>
                  } @else if (ticket.status === 'ACTIVE') {
                    <button class="btn btn-sm btn-outline-primary w-100" (click)="downloadTicket()">
                      Download Ticket
                    </button>
                  }
                </div>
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
    this.ticketService.listMine({ page: this.page, perPage: 10 }).subscribe({
      next: (res) => {
        this.tickets = res.data?.tickets || [];
        this.meta = res.meta || this.meta;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  payNow(): void {
    if (this.payment?.snapUrl) {
      window.open(this.payment.snapUrl, '_blank');
    }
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
