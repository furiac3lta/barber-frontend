import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: 'booking/services',
        loadComponent: () =>
          import('./features/booking/services/booking-services.page')
            .then(m => m.BookingServicesPage)
      },
      {
        path: 'booking/date',
        loadComponent: () =>
          import('./features/booking/date/booking-date.page')
            .then(m => m.BookingDatePage)
      },
      {
        path: 'booking/slots',
        loadComponent: () =>
          import('./features/booking/slots/booking-slots.page')
            .then(m => m.BookingSlotsPage)
      },
      {
        path: 'booking/confirm',
        loadComponent: () =>
          import('./features/booking/confirm/booking-confirm.page')
            .then(m => m.BookingConfirmPage)
      },
      { path: '', redirectTo: 'booking/services', pathMatch: 'full' }
    ]
  },

  {
    path: 'my-appointments',
    loadComponent: () =>
      import('./pages/my-appointments/my-appointments')
        .then(m => m.MyAppointmentsPage)
  },

  { path: '', pathMatch: 'full', redirectTo: 'booking/services' },
  { path: '**', redirectTo: 'booking/services' }
];
