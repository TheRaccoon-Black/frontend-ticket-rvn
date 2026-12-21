import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-register',
  template: `
    <div class="auth-page">

      <nav class="auth-nav">
        <a routerLink="/" class="auth-nav-brand">
          <span class="auth-nav-mark">R</span>
          RVN<span class="auth-nav-thin">·TICKET</span>
        </a>
        <a routerLink="/" class="auth-nav-back">← Back to Home</a>
      </nav>

      <div class="auth-split">

        <!-- Left: Brand panel -->
        <div class="auth-panel">
          <div class="auth-panel-inner">
            <p class="auth-panel-eyebrow">Get started</p>
            <h2 class="auth-panel-title">
              Create your account,<br>
              start buying tickets.
            </h2>
            <p class="auth-panel-text">
              Browse upcoming events, purchase tickets with QR
              check-in, and manage your purchase history.
            </p>
          </div>
        </div>

        <!-- Right: Form -->
        <div class="auth-form-wrap">
          <div class="auth-form">
            <h3 class="auth-form-title">Create Account</h3>
            <p class="auth-form-sub">Join thousands of event-goers.</p>

            @if (error(); as e) {
              <div class="auth-error" role="alert">{{ e }}</div>
            }

            <form (ngSubmit)="onSubmit()" #f="ngForm" class="auth-fields">
              <div class="auth-field">
                <label for="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  [(ngModel)]="name"
                  placeholder="John Doe"
                  required
                >
              </div>

              <div class="auth-field">
                <label for="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  [(ngModel)]="email"
                  placeholder="you@example.com"
                  email
                  required
                >
              </div>

              <div class="auth-field">
                <label for="password">Password</label>
                <div class="auth-input-wrap">
                  <input
                    id="password"
                    [type]="showPassword ? 'text' : 'password'"
                    name="password"
                    [(ngModel)]="password"
                    placeholder="Min. 8 characters"
                    required
                    minlength="8"
                  >
                  <button
                    type="button"
                    class="auth-eye"
                    (click)="showPassword = !showPassword"
                    [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'"
                  >
                    <svg *ngIf="!showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                    <svg *ngIf="showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                class="auth-submit"
                [disabled]="loading() || !f.valid"
              >
                @if (loading()) {
                  <span class="auth-spinner"></span> Creating...
                } @else {
                  Register →
                }
              </button>
            </form>

            <div class="auth-divider"><span>or</span></div>

            <p class="auth-alt">
              Already have an account?
              <a routerLink="/login" class="auth-link">Sign in</a>
            </p>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
      font-family: var(--font-body);
      background: var(--bg);
      color: var(--ink);
    }
  `,
})
export class RegisterComponent implements OnInit {
  name = '';
  email = '';
  password = '';
  showPassword = false;
  loading = signal(false);
  error = signal<string | null>(null);

  private authService = inject(AuthService);
  private router = inject(Router);

  ngOnInit(): void {
    const params = new URLSearchParams(this.router.url.split('?')[1] || '');
    const err = params.get('error');
    if (err) this.error.set(decodeURIComponent(err));
  }

  onSubmit(): void {
    if (!this.name || !this.email || !this.password) return;
    this.loading.set(true);
    this.error.set(null);
    this.authService.register({ name: this.name, email: this.email, password: this.password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/login');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.error?.message || 'Registration failed.');
      },
    });
  }
}
