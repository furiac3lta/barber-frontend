import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AppointmentService, AppointmentResponse } from '../../core/services/appointment.service';
import { AuthService } from '../../core/services/auth.service';
import { AuthStore } from '../../core/auth/auth.store';
import { BarberService, BarberDTO } from '../../core/services/barber.service';
import { Router } from '@angular/router';
import { BookingStateService } from '../../features/booking/booking-state.service.ts';

@Component({
  standalone: true,
  selector: 'app-my-appointments-page',
  imports: [CommonModule, FormsModule],
  templateUrl: 'my-appointments.html',
})
export class MyAppointmentsPage {
  private appointmentService = inject(AppointmentService);
  private auth = inject(AuthService);
  private store = inject(AuthStore);
  private barberService = inject(BarberService);
  private router = inject(Router);
  private bookingState = inject(BookingStateService);

  loading = false;
  errorMsg = '';
  passwordMsg = '';
  passwordLoading = false;
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  appointments: AppointmentResponse[] = [];
  barbers: BarberDTO[] = [];
  barberMap = new Map<number, string>();

  ngOnInit() {
    this.loadBarbers();
    this.load();
  }

  private loadBarbers() {
    const businessId = this.store.businessId ?? 1;
    this.barberService.getByBusiness(businessId).subscribe({
      next: (res) => {
        this.barbers = res ?? [];
        this.barberMap = new Map(this.barbers.map(b => [b.id, b.name]));
      },
      error: () => {
        this.barberMap = new Map();
      }
    });
  }

  load() {
    this.loading = true;
    this.errorMsg = '';
    this.appointments = [];

    this.auth.me().subscribe({
      next: (me) => this.loadByPhone(me.phone),
      error: () => {
        if (this.store.phone) {
          this.loadByPhone(this.store.phone);
          return;
        }
        this.errorMsg = 'No se pudo obtener el usuario';
        this.loading = false;
      }
    });
  }

  private loadByPhone(phone: string) {
    this.appointmentService.getByPhone(phone).subscribe({
      next: (a: AppointmentResponse[]) => {
        this.appointments = (a ?? []).sort((x, y) => {
          const dx = `${x.date}T${x.time}`.localeCompare(`${y.date}T${y.time}`);
          return dx;
        });
        this.loading = false;
      },
      error: (err: any) => {
        this.errorMsg = err?.error?.message ?? 'Error buscando reservas';
        this.loading = false;
      }
    });
  }

  barberLabel(a: AppointmentResponse): string {
    if (a.barberName) return a.barberName;
    if (a.barberId && this.barberMap.has(a.barberId)) {
      return this.barberMap.get(a.barberId)!;
    }
    return 'Profesional';
  }

  reprogram(a: AppointmentResponse) {
    this.bookingState.serviceId = a.serviceId;
    this.bookingState.serviceName = a.serviceName;
    this.bookingState.serviceDuration = a.serviceDurationMin;
    if (a.barberId) {
      this.bookingState.barberId = a.barberId;
      this.bookingState.barberName = this.barberLabel(a);
    } else {
      this.bookingState.barberId = undefined;
      this.bookingState.barberName = undefined;
    }
    this.bookingState.date = undefined;
    this.bookingState.time = undefined;
    this.bookingState.rescheduleAppointmentId = a.id;
    sessionStorage.setItem('rescheduleAppointmentId', String(a.id));

    const nextRoute = this.bookingState.barberId ? '/booking/date' : '/booking/barber';
    this.router.navigate([nextRoute]);
  }

  cancel(id: number) {
    this.loading = true;
    this.errorMsg = '';

    this.appointmentService.cancel(id).subscribe({
      next: () => this.load(),
      error: (err: any) => {
        this.errorMsg = err?.error?.message ?? 'Error cancelando';
        this.loading = false;
      }
    });
  }

  badge(status: AppointmentResponse['status']) {
    if (status === 'RESERVED') return 'bg-blue-50 text-blue-700 border-blue-200';
    if (status === 'CANCELED') return 'bg-neutral-100 text-neutral-700 border-neutral-200';
    return 'bg-green-50 text-green-700 border-green-200';
  }

  changeOwnPassword() {
    this.passwordMsg = '';
    if (!this.currentPassword.trim() || !this.newPassword.trim() || !this.confirmPassword.trim()) {
      this.passwordMsg = 'Completá todos los campos';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.passwordMsg = 'Las contraseñas no coinciden';
      return;
    }
    this.passwordLoading = true;
    this.auth.changePassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
      confirmPassword: this.confirmPassword
    }).subscribe({
      next: (res) => {
        this.passwordMsg = res?.message ?? 'Contraseña actualizada';
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.passwordLoading = false;
      },
      error: (err) => {
        this.passwordMsg = err?.error?.message ?? 'No se pudo actualizar la contraseña';
        this.passwordLoading = false;
      }
    });
  }
}
