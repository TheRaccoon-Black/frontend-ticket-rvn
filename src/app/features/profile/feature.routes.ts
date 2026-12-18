import { Routes } from '@angular/router';

export const featureRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./profile.component').then(m => m.ProfileComponent),
    data: { title: 'Profile' },
  },
];
