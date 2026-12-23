import { Component, Input, Output, EventEmitter } from '@angular/core';

/**
 * Confirm dialog component — replaces window.confirm() calls.
 *
 * CSS classes (in styles.css):
 *   .modal-overlay, .modal-card (narrow), .modal-body, .modal-footer
 *   .confirm-message, .confirm-detail, .confirm-actions
 *   .app-btn--primary (confirm), .app-btn--ghost (cancel)
 *
 * Usage:
 *   @if (showConfirm) {
 *     <app-confirm-dialog
 *       [message]="'Delete user?'"
 *       [detail]="'This cannot be undone.'"
 *       [actionLabel]="'Delete'"
 *       (confirmed)="doDelete()"
 *       (cancelled)="showConfirm = false" />
 *   }
 */
@Component({
  standalone: true,
  selector: 'app-confirm-dialog',
  template: `
    <div class="modal-overlay" (click)="onOverlayClick($event)">
      <div class="modal-card modal-card--confirm" (click)="$event.stopPropagation()">
        <div class="modal-body">
          <p class="confirm-message">{{ message }}</p>
          @if (detail) {
            <p class="confirm-detail">{{ detail }}</p>
          }
        </div>
        <div class="modal-footer">
          <button class="app-btn app-btn--ghost" (click)="cancelled.emit()">Cancel</button>
          <button class="app-btn app-btn--primary confirm-btn--danger" (click)="confirmed.emit()">
            {{ actionLabel }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  @Input() message = '';
  @Input() detail = '';
  @Input() actionLabel = 'Confirm';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onOverlayClick(ev: MouseEvent): void {
    if (ev.target === ev.currentTarget) {
      this.cancelled.emit();
    }
  }
}
