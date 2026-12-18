import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-unauthorized',
  template: `
    <div class="container text-center py-5">
      <h1 class="display-1 fw-bold">403</h1>
      <h2 class="mb-4">Access Denied</h2>
      <p class="text-muted mb-4">You don't have permission to access this page.</p>
      <a routerLink="/" class="btn btn-primary">Back to Home</a>
    </div>
  `,
})
export class UnauthorizedComponent {}
