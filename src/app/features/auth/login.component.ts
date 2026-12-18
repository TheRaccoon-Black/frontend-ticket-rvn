import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-login',
  template: `
    <div class="container d-flex justify-content-center align-items-center py-5">
      <div class="card shadow-sm" style="max-width: 420px;">
        <div class="card-body p-4">
          <h2 class="text-center mb-4">Sign In</h2>
          @if (error; as e) {
            <div class="alert alert-danger" role="alert">{{ e }}</div>
          }
          <form (ngSubmit)="onSubmit()" #f="ngForm">
            <div class="mb-3">
              <label for="email" class="form-label">Email</label>
              <input
                id="email"
                type="email"
                class="form-control"
                name="email"
                [(ngModel)]="email"
                email
                required
              >
            </div>
            <div class="mb-3">
              <label for="password" class="form-label">Password</label>
              <input
                id="password"
                type="password"
                class="form-control"
                name="password"
                [(ngModel)]="password"
                required
              >
            </div>
            <button type="submit" class="btn btn-primary w-100" [disabled]="loading || !f.valid">
              @if (loading) { Signing in... } @else { Sign in }
            </button>
          </form>
          <p class="text-center mt-3 mb-0">
            Don't have an account?
            <a routerLink="/register" class="text-decoration-none">Register</a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  loading = false;
  error: string | null = null;

  private authService = inject(AuthService);
  private router = inject(Router);

  ngOnInit(): void {
    this.error = this.router.url.includes('error=') ? new URLSearchParams(this.router.url.split('?')[1]).get('error') : null;
  }

  onSubmit(): void {
    if (!this.email || !this.password) return;
    this.loading = true;
    this.error = null;
    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.loading = false;
        const redirect = new URLSearchParams(this.router.url.split('?')[1] || '').get('redirect');
        this.router.navigateByUrl(redirect || '/profile');
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error?.message || 'Login failed. Please try again.';
      },
    });
  }
}
