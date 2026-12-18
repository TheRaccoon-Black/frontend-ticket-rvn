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
    <div class="container py-4">
      <h3 class="mb-4">Payment History</h3>

      @if (loading) {
        <div class="text-center py-5"><div class="spinner-border"></div></div>
      } @else if (payments.length === 0) {
        <div class="alert alert-info">No payments yet.</div>
      } @else {
        <div class="table-responsive">
          <table class="table table-hover">
            <thead class="table-light">
              <tr>
                <th>Order Ref</th>
                <th class="text-end">Amount</th>
                <th>Status</th>
                <th class="text-end">Created</th>
                <th class="text-end">Paid At</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (p of payments; track p.id) {
                <tr>
                  <td><code>{{ p.orderRef | slice:0:12 }}...</code></td>
                  <td class="text-end">Rp {{ p.amount | number }}</td>
                  <td><app-status-badge [status]="p.status"></app-status-badge></td>
                  <td class="text-end text-muted">{{ p.createdAt | date: 'short' }}</td>
                  <td class="text-end text-muted">{{ p.paidAt ? (p.paidAt | date: 'short') : '—' }}</td>
                  <td class="text-end">
                    @if (p.status === 'PENDING' && p.snapUrl) {
                      <a [href]="p.snapUrl" target="_blank" class="btn btn-sm btn-warning me-1">Pay</a>
                    }
                    @if (p.status === 'PENDING') {
                      <button class="btn btn-sm btn-outline-secondary me-1" (click)="refresh(p)">Refresh</button>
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
