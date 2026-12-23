import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { PaymentService } from '../../core/services/payment.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { FilterTabsComponent } from '../../shared/components/filter-tabs.component';
import { SpinnerComponent } from '../../shared/components/spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { Payment } from '../../core/models/ticket.model';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'PAID', label: 'Paid' },
  { key: 'EXPIRED', label: 'Expired' },
];

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent, PaginationComponent, PageHeaderComponent, FilterTabsComponent, SpinnerComponent, EmptyStateComponent],
  selector: 'app-payments',
  template: `
    <app-page-header title="Payment History" subtitle="All your payment transactions" variant="user">
      <a routerLink="/browse" class="user-btn user-btn--primary">+ Browse Events</a>
    </app-page-header>

    <app-filter-tabs
      [tabs]="filterTabs.map((f) => ({ label: f.label, value: f.key }))"
      [active]="activeFilter"
      (selected)="setFilter($event)" />

    @if (loading) {
      <app-spinner label="Loading payments…" />
    } @else if (payments.length === 0) {
      <app-empty-state variant="user">No payments yet. <a routerLink="/browse">Browse events →</a></app-empty-state>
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
  `,
})
export class PaymentsComponent implements OnInit {
  payments: Payment[] = [];
  meta = { page: 1, perPage: 10, total: 0, totalPages: 1 };
  loading = true;
  activeFilter = '';
  filterTabs = FILTERS;
  private page = 1;

  private paymentService = inject(PaymentService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loadPage(this.page);
  }

  setFilter(key: string | number | null): void {
    this.activeFilter = (key ?? '') as string;
    this.page = 1;
    this.loadPage(this.page);
  }

  loadPage(p: number): void {
    this.page = p;
    this.loading = true;
    const filters: any = { page: p, perPage: 10 };
    if (this.activeFilter) filters.status = this.activeFilter;
    this.paymentService.listMine(filters).subscribe({
      next: (res: any) => {
        this.payments = res?.data?.payments || [];
        this.meta = res?.meta || this.meta;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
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
