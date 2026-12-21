import { Component, Input } from '@angular/core';

const STATUS_CLASSES: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700 border-amber-200',
  ACTIVE: 'bg-green-100 text-green-700 border-green-200',
  CHECKED_IN: 'bg-blue-100 text-blue-700 border-blue-200',
  EXPIRED: 'bg-red-100 text-red-700 border-red-200',
  DRAFT: 'bg-gray-100 text-gray-600 border-gray-200',
  UPCOMING: 'bg-blue-100 text-blue-700 border-blue-200',
  ONGOING: 'bg-green-100 text-green-700 border-green-200',
  PAST: 'bg-gray-100 text-gray-500 border-gray-200',
  CANCELLED: 'bg-red-100 text-red-700 border-red-200',
  PAID: 'bg-green-100 text-green-700 border-green-200',
  FAILED: 'bg-red-100 text-red-700 border-red-200',
  DEACTIVATED: 'bg-red-100 text-red-700 border-red-200',
};

@Component({
  standalone: true,
  selector: 'app-status-badge',
  template: `
    <span [class]="'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ' + badgeClass()">{{ status }}</span>
  `,
})
export class StatusBadgeComponent {
  @Input() status: string = '';

  badgeClass(): string {
    return STATUS_CLASSES[this.status] || 'bg-gray-100 text-gray-600 border-gray-200';
  }
}
