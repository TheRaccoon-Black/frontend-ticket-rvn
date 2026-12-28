import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  selector: 'app-header',
  template: `
    <nav class="nav">
      <a routerLink="/" class="nav-brand">
        <span class="nav-brand-mark">R</span>
        RVN<span class="nav-brand-thin">·TICKET</span>
      </a>
      <div class="nav-links">
        @if (home()) {
          <a routerLink="/events" class="nav-link">Events</a>
          <a routerLink="/gallery" class="nav-link">Gallery</a>
        } @else {
          <a routerLink="/" class="nav-link">Home</a>
          <a routerLink="/gallery" class="nav-link">Gallery</a>
        }
        @if (user()) {
          <a [routerLink]="dashboardLink()" class="nav-link">Dashboard</a>
          <button class="nav-link nav-link--ghost" (click)="logout()">Log out</button>
        } @else {
          <a routerLink="/login" class="nav-link">Sign In</a>
          <a routerLink="/register" class="nav-link nav-cta">Register</a>
        }
      </div>
    </nav>
  `,
})
export class HeaderComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  user = toSignal(this.authService.currentUser$, {
    initialValue: this.authService.getCurrentUser(),
  });

  home(): boolean {
    return this.router.url === '/';
  }

  dashboardLink(): string {
    const role = this.user()?.role;
    return role === 'ADMIN' || role === 'STAFF' ? '/admin' : '/dashboard';
  }

  logout(): void {
    this.authService.logout();
  }
}
