import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent),
    data: { title: 'Tiket - Home' },
  },
  {
    path: 'events',
    loadComponent: () => import('./features/events/events.component').then(m => m.EventsComponent),
    data: { title: 'Events' },
  },
  {
    path: 'events/:slug',
    loadComponent: () => import('./pages/detail/event-detail.component').then(m => m.EventDetailComponent),
    data: { title: 'Event Detail' },
  },
  {
    path: 'gallery',
    loadComponent: () => import('./features/gallery/gallery.component').then(m => m.GalleryComponent),
    data: { title: 'Gallery' },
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
    loadComponent: () => import('./layouts/user-layout.component').then(m => m.UserLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        data: { title: 'My Dashboard' },
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
        data: { title: 'Profile' },
      },
      {
        path: 'tickets',
        loadComponent: () => import('./features/tickets/tickets.component').then(m => m.TicketsComponent),
        data: { title: 'My Tickets' },
      },
      {
        path: 'payments',
        loadComponent: () => import('./features/payments/payments.component').then(m => m.PaymentsComponent),
        data: { title: 'Payments' },
      },
      {
        path: 'browse',
        loadComponent: () => import('./features/user-events/user-events.component').then(m => m.UserEventsComponent),
        data: { title: 'Browse Events' },
      },
    ],
  },
  {
    path: 'admin',
    canActivate: [AuthGuard],
    loadComponent: () => import('./layouts/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent),
        data: { title: 'Admin Dashboard' },
      },
      {
        path: 'tickets',
        loadComponent: () => import('./features/admin/admin-tickets.component').then(m => m.AdminTicketsComponent),
        data: { title: 'Admin - Tickets' },
      },
      {
        path: 'events',
        loadComponent: () => import('./features/admin/admin-events.component').then(m => m.AdminEventsComponent),
        data: { title: 'Admin - Events' },
      },
      {
        path: 'gallery',
        loadComponent: () => import('./features/admin/admin-gallery.component').then(m => m.AdminGalleryComponent),
        data: { title: 'Admin - Gallery' },
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/admin-users.component').then(m => m.AdminUsersComponent),
        data: { title: 'Admin - Users' },
      },
      {
        path: 'payments',
        loadComponent: () => import('./features/admin/admin-payments.component').then(m => m.AdminPaymentsComponent),
        data: { title: 'Admin - Payments' },
      },
      {
        path: 'content',
        loadComponent: () => import('./features/admin/admin-content.component').then(m => m.AdminContentComponent),
        data: { title: 'Admin - Content' },
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/admin/admin-settings.component').then(m => m.AdminSettingsComponent),
        data: { title: 'Admin - Settings' },
      },
    ],
    data: { role: 'ADMIN' },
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
