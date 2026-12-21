import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-pagination',
  template: `
    <nav *ngIf="meta.totalPages > 1" class="flex items-center justify-center gap-1 mt-8">
      <button (click)="prev()" [disabled]="meta.page <= 1"
              class="px-3 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
        ‹ Prev
      </button>
      @for (p of pages; track p) {
        <button (click)="go(p)" [class]="p === meta.page ? 'px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg font-medium' : 'px-3 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors'">{{ p }}</button>
      }
      <button (click)="next()" [disabled]="meta.page >= meta.totalPages"
              class="px-3 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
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
