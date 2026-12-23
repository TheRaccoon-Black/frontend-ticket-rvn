import { Component, Input, Output, EventEmitter } from '@angular/core';

/**
 * Reusable modal shell with overlay, header, body, and footer.
 *
 * CSS classes (all in styles.css):
 *   .modal-overlay, .modal-card, .modal-header, .modal-title,
 *   .modal-close, .modal-body, .modal-footer
 *
 * Usage:
 *   <app-modal-shell [title]="'Edit User'" (close)="closeUserForm()">
 *     <ng-content select="[modalBody]"> — form fields go here </ng-content>
 *     <ng-content select="[modalFooter]"> — buttons go here </ng-content>
 *   </app-modal-shell>
 *
 * Or project the entire body directly (simpler, wraps in .modal-body):
 *   <app-modal-shell [title]="modalTitle" (close)="closeModal()">
 *     <form>...</form>
 *     <ng-container [modalFooter]>
 *       <button ...>Cancel</button>
 *       <button ...>Save</button>
 *     </ng-container>
 *   </app-modal-shell>
 */
@Component({
  standalone: true,
  selector: 'app-modal-shell',
  template: `
    <div class="modal-overlay" (click)="onOverlayClick($event)">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">{{ title }}</h3>
          <button class="modal-close" (click)="close.emit()" aria-label="Close">✕</button>
        </div>
        <div class="modal-body">
          <ng-content select="[modalBody]"></ng-content>
        </div>
        <div class="modal-footer">
          <ng-content select="[modalFooter]"></ng-content>
        </div>
      </div>
    </div>
  `,
})
export class ModalShellComponent {
  @Input() title = '';
  @Output() close = new EventEmitter<void>();

  onOverlayClick(ev: MouseEvent): void {
    if (ev.target === ev.currentTarget) {
      this.close.emit();
    }
  }
}
