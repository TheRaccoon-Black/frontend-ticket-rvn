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
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h3 class="text-xl font-bold text-gray-900 mb-6">Payment History</h3>

      @if (loading) {
        <div class="flex justify-center py-20">
          <div class="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      } @else if (payments.length === 0) {
        <div class="p-4 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm">No payments yet.</div>
      } @else {
        <div class="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50 text-left text-gray-500 text-xs uppercase tracking-wide">
                <th class="px-4 py-3">Order Ref</th>
                <th class="px-4 py-3 text-right">Amount</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3 text-right">Created</th>
                <th class="px-4 py-3 text-right">Paid At</th>
                <th class="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (p of payments; track p.id) {
                <tr class="hover:bg-gray-50 transition-colors">
                  <td class="px-4 py-3 font-mono text-xs text-gray-600">{{ p.orderRef | slice:0:12 }}...</td>
                  <td class="px-4 py-3 text-right font-medium text-gray-900">Rp {{ p.amount | number }}</td>
                  <td class="px-4 py-3"><app-status-badge [status]="p.status"></app-status-badge></td>
                  <td class="px-4 py-3 text-right text-gray-500">{{ p.createdAt | date: 'short' }}</td>
                  <td class="px-4 py-3 text-right text-gray-500">{{ p.paidAt ? (p.paidAt | date: 'short') : '—' }}</td>
                  <td class="px-4 py-3 text-right">
                    @if (p.status === 'PENDING' && p.snapUrl) {
                      <a [href]="p.snapUrl" target="_blank" class="inline-block mr-2 px-3 py-1.5 bg-amber-500 text-white text-xs font-medium rounded-lg hover:bg-amber-600 transition-colors">Pay</a>
                    }
                    @if (p.status === 'PENDING') {
                      <button class="inline-block px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-medium rounded-lg hover:bg-gray-50 transition-colors" (click)="refresh(p)">Refresh</button>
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
