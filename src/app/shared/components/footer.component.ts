import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  selector: 'app-footer',
  template: `
    <footer class="footer">
      <div class="footer-inner">
        <div class="footer-grid">
          <div class="footer-col footer-col-brand">
            <span class="footer-logo">RVN<span class="nav-brand-thin">·TICKET</span></span>
            <p>
              Premium ticketing for events, classes, and experiences.<br>
              One platform, end to end.
            </p>
          </div>
          <div class="footer-col">
            <h4>Navigate</h4>
            <a routerLink="/">Home</a>
            <a routerLink="/events">Events</a>
            <a routerLink="/gallery">Gallery</a>
            @if (user()) {
              <a [routerLink]="dashboardLink()">Dashboard</a>
            } @else {
              <a routerLink="/login">Sign In</a>
              <a routerLink="/register">Register</a>
            }
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2026 RVN Management. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  private authService = inject(AuthService);

  user = toSignal(this.authService.currentUser$, {
    initialValue: this.authService.getCurrentUser(),
  });

  dashboardLink(): string {
    const role = this.user()?.role;
    return role === 'ADMIN' || role === 'STAFF' ? '/admin' : '/dashboard';
  }
}
