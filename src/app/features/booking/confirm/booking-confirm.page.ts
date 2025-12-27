import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { BookingStateService } from '../booking.state';
import { AppointmentService, AppointmentResponse } from '../../../core/services/appointment.service';

@Component({
  standalone: true,
  selector: 'app-booking-confirm-page',
  imports: [CommonModule],
  templateUrl: './booking-confirm.page.html',
})
export class BookingConfirmPage {
  state = inject(BookingStateService);
  router = inject(Router);
  private appointmentService = inject(AppointmentService);

  loading = false;
  errorMsg = '';
  ok = false;

  // 👇 guardamos la respuesta real
  appointment?: AppointmentResponse;

  ngOnInit() {
    if (!this.state.isReadyForConfirm()) {
      this.router.navigate(['/booking/services']);
    }
  }

  confirm() {
    this.loading = true;
    this.errorMsg = '';

    this.appointmentService.create({
      businessId: this.state.businessId,
      serviceId: this.state.serviceId!,
      clientId: this.state.clientId,
      date: this.state.date,
      time: this.state.time
    }).subscribe({
      next: (res) => {
        this.loading = false;
        this.ok = true;

        // ✅ guardamos lo que vino del backend
        this.appointment = res;

        // ⚠️ recién ahora limpiamos el state
        this.state.reset();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message ?? 'Error reservando turno';
      }
    });
  }

  goHome() {
    this.router.navigate(['/booking/services']);
  }
}

