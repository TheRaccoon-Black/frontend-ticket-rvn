import { Component, Input } from '@angular/core';

/**
 * Reusable loading spinner.
 *
 * CSS classes (in styles.css):
 *   .user-loading (container), .user-spinner (circle), .user-loading-text (label)
 *
 * Usage:
 *   <app-spinner text="Loading events…" />
 *   <app-spinner />          <!-- just the spinner, no text -->
 */
@Component({
  standalone: true,
  selector: 'app-spinner',
  template: `
    <div class="user-loading">
      <div class="user-spinner"></div>
      @if (text) {
        <p class="user-loading-text">{{ text }}</p>
      }
    </div>
  `,
})
export class SpinnerComponent {
  /** Optional label shown below the spinner */
  @Input() text = '';
}
