import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AppointmentService, AppointmentResponse } from '../../core/services/appointment.service';

@Component({
  standalone: true,
  selector: 'app-my-appointments-page',
  imports: [CommonModule, FormsModule],
  templateUrl: 'my-appointments.html',
})
export class MyAppointmentsPage {
  private appointmentService = inject(AppointmentService);

  phone = '';
  loading = false;
  errorMsg = '';

  appointments: AppointmentResponse[] = [];

  load() {
    const p = this.phone.trim();
    if (!p) return;

    this.loading = true;
    this.errorMsg = '';
    this.appointments = [];

    this.appointmentService.getByPhone(p).subscribe({
      next: (a: AppointmentResponse[]) => {
        // opcional: ordenar por fecha/hora
        this.appointments = (a ?? []).sort((x, y) => {
          const dx = `${x.date}T${x.time}`.localeCompare(`${y.date}T${y.time}`);
          return dx;
        });
        this.loading = false;
      },
      error: (err: any) => {
        this.errorMsg = err?.error?.message ?? 'Error buscando turnos';
        this.loading = false;
      }
    });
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
}
