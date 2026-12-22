import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-not-found',
  template: `
    <div style="min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:3rem;text-align:center">
      <p style="font-family:var(--font-display);font-size:5rem;font-weight:300;color:var(--ink-muted);line-height:1">404</p>
      <h2 style="font-family:var(--font-display);font-size:1.5rem;font-weight:300;color:var(--ink);margin:1rem 0 0.5rem">Page Not Found</h2>
      <p style="font-size:0.8125rem;color:var(--ink-soft);margin:0 0 2rem">The page you're looking for doesn't exist.</p>
      <a routerLink="/" class="app-btn app-btn--primary">← Back to Home</a>
    </div>
  `,
})
export class NotFoundComponent {}
