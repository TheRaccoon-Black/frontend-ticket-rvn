import { Component, Input } from '@angular/core';

const STATUS_STYLES: Record<string, string> = {
  PENDING:     'status-badge--amber',
  ACTIVE:      'status-badge--green',
  CHECKED_IN:  'status-badge--blue',
  EXPIRED:     'status-badge--red',
  DRAFT:       'status-badge--gray',
  UPCOMING:    'status-badge--blue',
  ONGOING:     'status-badge--green',
  PAST:        'status-badge--gray',
  CANCELLED:   'status-badge--red',
  PAID:        'status-badge--green',
  FAILED:      'status-badge--red',
  DEACTIVATED: 'status-badge--red',
};

@Component({
  standalone: true,
  selector: 'app-status-badge',
  template: `
    <span [class]="'status-badge ' + badgeClass()">{{ status }}</span>
  `,
})
export class StatusBadgeComponent {
  @Input() status: string = '';

  badgeClass(): string {
    return STATUS_STYLES[this.status] || 'status-badge--gray';
  }
}
