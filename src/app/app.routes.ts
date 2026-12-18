import { Routes, Route, UrlSegment } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

function loadFeature(path: string) {
  return () => import(`./features/${path}/feature.routes`);
}

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent),
    pathMatch: 'full',
    data: { title: 'Tiket - Home' },
  },
  {
    path: 'events/:slug',
    loadComponent: () => import('./pages/detail/event-detail.component').then(m => m.EventDetailComponent),
    data: { title: 'Event Detail' },
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent),
    data: { title: 'Login' },
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent),
    data: { title: 'Register' },
  },
  {
    path: '',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    children: [
      {
        path: 'profile',
        loadChildren: loadFeature('profile'),
        data: { role: 'USER' },
      },
      {
        path: 'tickets',
        loadChildren: loadFeature('tickets'),
        data: { role: 'USER' },
      },
      {
        path: 'payments',
        loadChildren: loadFeature('payments'),
        data: { role: 'USER' },
      },
      {
        path: 'admin',
        loadChildren: loadFeature('admin'),
        data: { role: 'ADMIN' },
      },
    ],
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./shared/components/unauthorized.component').then(m => m.UnauthorizedComponent),
    data: { title: '403' },
  },
  {
    path: '**',
    loadComponent: () => import('./shared/components/not-found.component').then(m => m.NotFoundComponent),
    data: { title: '404' },
  },
];
