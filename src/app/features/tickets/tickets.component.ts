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
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-xl font-bold text-gray-900">My Tickets</h3>
        <a routerLink="/events" class="text-sm border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors">+ Buy Tickets</a>
      </div>

      @if (loading) {
        <div class="flex justify-center py-20">
          <div class="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      } @else if (tickets.length === 0) {
        <div class="p-4 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm">No tickets yet.</div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (ticket of tickets; track ticket.id) {
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col">
              <div class="flex items-start justify-between mb-2">
                <h5 class="font-semibold text-gray-900">{{ ticket.eventClass?.name || 'Ticket' }}</h5>
                <app-status-badge [status]="ticket.status"></app-status-badge>
              </div>
              @if (ticket.eventClass?.event) {
                <p class="text-sm text-gray-500 mb-2">
                  {{ ticket.eventClass.event.title }} · {{ ticket.eventClass.event.eventDate | date: 'mediumDate' }}
                </p>
              }
              <p class="text-sm text-gray-700 mb-4">
                <span class="font-medium">Code:</span> <code class="bg-gray-100 px-1.5 py-0.5 rounded text-xs">{{ ticket.code }}</code>
                <br>
                <span class="font-medium">Price:</span> Rp {{ ticket.total | number }}
              </p>
              <div class="mt-auto space-y-2">
                @if (ticket.status === 'PENDING' && payment) {
                  <button class="w-full py-2 px-3 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 transition-colors" (click)="payNow()">
                    Pay Now
                  </button>
                  <button class="w-full py-2 px-3 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors" (click)="refreshPayment()">
                    Refresh Status
                  </button>
                } @else if (ticket.status === 'ACTIVE') {
                  <button class="w-full py-2 px-3 border border-blue-600 text-blue-600 text-sm font-medium rounded-lg hover:bg-blue-50 transition-colors" (click)="downloadTicket()">
                    Download Ticket
                  </button>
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
