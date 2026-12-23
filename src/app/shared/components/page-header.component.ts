import { Component, Input } from '@angular/core';

/**
 * Shared page header for user and admin pages.
 *
 * CSS classes:
 *   variant="user"  → .user-header / .user-title / .user-sub / .user-header-actions
 *   variant="admin" → .admin-header / .admin-title / .admin-sub
 *
 * Usage:
 *   <app-page-header title="My Tickets" subtitle="Your purchased tickets" variant="user">
 *     <div class="user-header-actions">
 *       <a class="user-btn user-btn--primary" routerLink="/events">+ Buy Tickets</a>
 *     </div>
 *   </app-page-header>
 */
@Component({
  standalone: true,
  selector: 'app-page-header',
  template: `
    @if (variant === 'user') {
      <div class="user-header">
        <div>
          <h1 class="user-title">{{ title }}</h1>
          @if (subtitle) {
            <p class="user-sub">{{ subtitle }}</p>
          }
        </div>
        <ng-content></ng-content>
      </div>
    } @else {
      <div class="admin-header">
        <div>
          <h1 class="admin-title">{{ title }}</h1>
          @if (subtitle) {
            <p class="admin-sub">{{ subtitle }}</p>
          }
        </div>
        <ng-content></ng-content>
      </div>
    }
  `,
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
  /** 'user' for user-layout pages, 'admin' for admin-layout pages */
  @Input() variant: 'user' | 'admin' = 'user';
}
