import { Routes } from '@angular/router';

export const featureRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./tickets.component').then(m => m.TicketsComponent),
    data: { title: 'My Tickets' },
  },
];
