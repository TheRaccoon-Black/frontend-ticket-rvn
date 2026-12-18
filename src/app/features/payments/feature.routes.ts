import { Routes } from '@angular/router';

export const featureRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./payments.component').then(m => m.PaymentsComponent),
    data: { title: 'Payments' },
  },
];
