import { Component, Input } from '@angular/core';

const STATUS_COLORS: Record<string, string> = {
  // Ticket status
  PENDING: 'warning',
  ACTIVE: 'success',
  CHECKED_IN: 'info',
  EXPIRED: 'danger',
  // Event status
  DRAFT: 'secondary',
  UPCOMING: 'info',
  ONGOING: 'success',
  PAST: 'secondary',
  CANCELLED: 'danger',
  // Payment status
  PAID: 'success',
  FAILED: 'danger',
  // User status
  DEACTIVATED: 'danger',
};

@Component({
  standalone: true,
  selector: 'app-status-badge',
  template: `
    <span class="badge text-bg-{{ color() }} status-badge">{{ status }}</span>
  `,
})
export class StatusBadgeComponent {
  @Input() status: string = '';

  color(): string {
    return STATUS_COLORS[this.status] || 'secondary';
  }
}
