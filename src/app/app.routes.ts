import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell.component';
import { AdminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      { path: 'booking/services', loadComponent: () => import('./features/booking/services/booking-services.page').then(m => m.BookingServicesPage) },
      {
        path: 'booking/barber',
        loadComponent: () =>
          import('./features/booking/barber/booking-barber.page')
            .then(m => m.BookingBarberPage)
      },
      { path: 'booking/date', loadComponent: () => import('./features/booking/date/booking-date.page').then(m => m.BookingDatePage) },
      { path: 'booking/slots', loadComponent: () => import('./features/booking/slots/booking-slots.page').then(m => m.BookingSlotsPage) },
      { path: 'booking/confirm', loadComponent: () => import('./features/booking/confirm/booking-confirm.page').then(m => m.BookingConfirmPage) },
      { path: '', redirectTo: 'booking/services', pathMatch: 'full' },
    ],
  },

  { path: 'admin/login', loadComponent: () => import('./features/admin/login/admin-login.page').then(m => m.AdminLoginPage) },
  { path: 'admin/dashboard', canActivate: [AdminGuard], loadComponent: () => import('./features/admin/dashboard/admin-dashboard.page').then(m => m.AdminDashboardPage) },

  { path: 'my-appointments', loadComponent: () => import('./pages/my-appointments/my-appointments').then(m => m.MyAppointmentsPage) },

  { path: '**', redirectTo: 'booking/services' }
];
