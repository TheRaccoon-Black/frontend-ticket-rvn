import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentService } from '../../core/services/payment.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { Payment } from '../../core/models/ticket.model';

@Component({
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent, PaginationComponent],
  selector: 'app-payments',
  template: `
    <div class="app-page">

      <div class="app-page-header">
        <div>
          <h1 class="app-page-title">Payment History</h1>
          <p class="app-page-sub">All your payment transactions</p>
        </div>
      </div>

      @if (loading) {
        <div class="app-spinner"></div>
      } @else if (payments.length === 0) {
        <div class="app-empty">No payments yet.</div>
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
    </div>
  `,
})
export class PaymentsComponent implements OnInit {
  payments: Payment[] = [];
  meta = { page: 1, perPage: 10, total: 0, totalPages: 1 };
  loading = true;
  private page = 1;

  private paymentService = inject(PaymentService);

  ngOnInit(): void {
    this.loadPage(this.page);
  }

  loadPage(p: number): void {
    this.page = p;
    this.loading = true;
    this.paymentService.listMine({ page: p, perPage: 10 }).subscribe({
      next: (res) => {
        this.payments = res.data?.payments || [];
        this.meta = res.meta || this.meta;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  refresh(p: Payment): void {
    this.paymentService.refresh(p.id).subscribe({
      next: (res) => {
        if (res.data?.refreshed) this.loadPage(this.page);
      },
    });
  }
}
