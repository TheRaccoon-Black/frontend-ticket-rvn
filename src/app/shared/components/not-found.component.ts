import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-not-found',
  template: `
    <div class="container text-center py-5">
      <h1 class="display-1 fw-bold">404</h1>
      <h2 class="mb-4">Page Not Found</h2>
      <p class="text-muted mb-4">The page you're looking for doesn't exist.</p>
      <a routerLink="/" class="btn btn-primary">Back to Home</a>
    </div>
  `,
})
export class NotFoundComponent {}
