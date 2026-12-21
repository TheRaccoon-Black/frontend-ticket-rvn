import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-unauthorized',
  template: `
    <div class="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <h1 class="text-7xl font-extrabold text-gray-200">403</h1>
      <h2 class="text-xl font-bold text-gray-900 mt-4">Access Denied</h2>
      <p class="text-gray-500 mt-2 mb-6">You don't have permission to access this page.</p>
      <a routerLink="/" class="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">Back to Home</a>
    </div>
  `,
})
export class UnauthorizedComponent {}
