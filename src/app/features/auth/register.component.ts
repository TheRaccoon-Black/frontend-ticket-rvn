import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-register',
  template: `
    <div class="container d-flex justify-content-center align-items-center py-5">
      <div class="card shadow-sm" style="max-width: 420px;">
        <div class="card-body p-4">
          <h2 class="text-center mb-4">Create Account</h2>
          @if (error; as e) {
            <div class="alert alert-danger" role="alert">{{ e }}</div>
          }
          <form (ngSubmit)="onSubmit()" #f="ngForm">
            <div class="mb-3">
              <label for="name" class="form-label">Full Name</label>
              <input id="name" type="text" class="form-control" name="name" [(ngModel)]="name" required>
            </div>
            <div class="mb-3">
              <label for="email" class="form-label">Email</label>
              <input id="email" type="email" class="form-control" name="email" [(ngModel)]="email" email required>
            </div>
            <div class="mb-3">
              <label for="password" class="form-label">Password</label>
              <input id="password" type="password" class="form-control" name="password" [(ngModel)]="password" required minlength="8">
              <div class="form-text">Minimum 8 characters.</div>
            </div>
            <button type="submit" class="btn btn-primary w-100" [disabled]="loading || !f.valid">
              @if (loading) { Creating... } @else { Register }
            </button>
          </form>
          <p class="text-center mt-3 mb-0">
            Already have an account?
            <a routerLink="/login" class="text-decoration-none">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent implements OnInit {
  name = '';
  email = '';
  password = '';
  loading = false;
  error: string | null = null;

  private authService = inject(AuthService);
  private router = inject(Router);

  ngOnInit(): void {
    const params = new URLSearchParams(this.router.url.split('?')[1] || '');
    this.error = params.get('error');
  }

  onSubmit(): void {
    if (!this.name || !this.email || !this.password) return;
    this.loading = true;
    this.error = null;
    this.authService.register({ name: this.name, email: this.email, password: this.password }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl('/login');
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error?.message || 'Registration failed.';
      },
    });
  }
}
