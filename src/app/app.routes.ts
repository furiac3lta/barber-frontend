import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell.component';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: 'business',
        loadComponent: () => import('./features/business/business-list.page')
          .then(m => m.BusinessListPage)
      },
      {
        path: 'super-admin',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['SUPER_ADMIN'] },
        loadComponent: () => import('./features/super-admin/super-admin.page')
          .then(m => m.SuperAdminPage)
      },
      {
        path: 'booking/services',
        loadComponent: () => import('./features/booking/services/booking-services.page').then(m => m.BookingServicesPage)
      },
      {
        path: 'booking/barber',
        loadComponent: () =>
          import('./features/booking/barber/booking-barber.page')
            .then(m => m.BookingBarberPage)
      },
      {
        path: 'booking/date',
        loadComponent: () => import('./features/booking/date/booking-date.page').then(m => m.BookingDatePage)
      },
      {
        path: 'booking/slots',
        loadComponent: () => import('./features/booking/slots/booking-slots.page').then(m => m.BookingSlotsPage)
      },
      {
        path: 'booking/confirm',
        loadComponent: () => import('./features/booking/confirm/booking-confirm.page').then(m => m.BookingConfirmPage)
      },
      { path: '', redirectTo: 'business', pathMatch: 'full' },
    ],
  },

  { path: 'admin/login', loadComponent: () => import('./features/admin/login/admin-login.page').then(m => m.AdminLoginPage) },
  { path: 'login', loadComponent: () => import('./features/auth/login/login.page').then(m => m.LoginPage) },
  {
    path: 'admin',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN', 'SUPER_ADMIN'] },
    loadComponent: () => import('./features/admin/admin.page').then(m => m.AdminPage)
  },
  {
    path: 'admin/business',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['SUPER_ADMIN'] },
    loadComponent: () => import('./features/admin/business/admin-business.page')
      .then(m => m.AdminBusinessPage)
  },
  {
    path: 'admin/calendar',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN', 'SUPER_ADMIN', 'BARBER'] },
    loadComponent: () => import('./features/admin/calendar/admin-calendar.page').then(m => m.AdminCalendarPage)
  },
  {
    path: 'admin/dashboard',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN', 'SUPER_ADMIN'] },
    loadComponent: () => import('./features/admin/dashboard/admin-dashboard.page').then(m => m.AdminDashboardPage)
  },

  {
    path: 'my-appointments',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['CLIENT'] },
    loadComponent: () => import('./pages/my-appointments/my-appointments').then(m => m.MyAppointmentsPage)
  },

  { path: '**', redirectTo: 'booking/services' }
];
