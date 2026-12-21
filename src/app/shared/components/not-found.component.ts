import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-not-found',
  template: `
    <div class="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <h1 class="text-7xl font-extrabold text-gray-200">404</h1>
      <h2 class="text-xl font-bold text-gray-900 mt-4">Page Not Found</h2>
      <p class="text-gray-500 mt-2 mb-6">The page you're looking for doesn't exist.</p>
      <a routerLink="/" class="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">Back to Home</a>
    </div>
  `,
})
export class NotFoundComponent {}
