import { Component, Input } from '@angular/core';

/**
 * Reusable empty-state block.
 *
 * CSS classes (in styles.css):
 *   .user-empty (user pages), .admin-empty (admin pages)
 *
 * Usage:
 *   <app-empty-state message="No tickets yet." variant="user" />
 *   <app-empty-state message="No events found." variant="admin" />
 *
 * You can also project content for rich empty states:
 *   <app-empty-state variant="user">
 *     <p>No tickets yet. <a routerLink="/events">Browse events →</a></p>
 *   </app-empty-state>
 */
@Component({
  standalone: true,
  selector: 'app-empty-state',
  template: `
    @if (variant === 'user') {
      <div class="user-empty">
        @if (message) { {{ message }} }
        <ng-content></ng-content>
      </div>
    } @else {
      <div class="admin-empty">
        @if (message) { {{ message }} }
        <ng-content></ng-content>
      </div>
    }
  `,
})
export class EmptyStateComponent {
  /** Plain-text message to display */
  @Input() message = '';
  /** 'user' → .user-empty, 'admin' → .admin-empty */
  @Input() variant: 'user' | 'admin' = 'user';
}
