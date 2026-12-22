import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-pagination',
  template: `
    <nav *ngIf="meta.totalPages > 1" class="app-pagination">
      <button (click)="prev()" [disabled]="meta.page <= 1" class="app-pagination-btn" [class.app-pagination-btn--active]="false">
        ‹ Prev
      </button>
      @for (p of pages; track p) {
        <button (click)="go(p)" [class]="'app-pagination-btn' + (p === meta.page ? ' app-pagination-btn--active' : '')">{{ p }}</button>
      }
      <button (click)="next()" [disabled]="meta.page >= meta.totalPages" class="app-pagination-btn">
        Next ›
      </button>
    </nav>
  `,
})
export class PaginationComponent {
  @Input() meta: { page: number; totalPages: number; total: number } = { page: 1, totalPages: 1, total: 0 };
  @Output() pageChange = new EventEmitter<number>();

  get pages(): number[] {
    const start = Math.max(1, this.meta.page - 2);
    const end = Math.min(this.meta.totalPages, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  prev(): void {
    if (this.meta.page > 1) this.pageChange.emit(this.meta.page - 1);
  }

  next(): void {
    if (this.meta.page < this.meta.totalPages) this.pageChange.emit(this.meta.page + 1);
  }

  go(p: number): void {
    this.pageChange.emit(p);
  }
}
