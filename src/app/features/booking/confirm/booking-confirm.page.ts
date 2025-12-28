// src/app/features/booking/confirm/booking-confirm.page.ts

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { BookingStateService } from '../booking-state.service.ts';
import {
  AppointmentService,
  AppointmentResponse,
  CreateAppointmentRequest
} from '../../../core/services/appointment.service';

@Component({
  standalone: true,
  selector: 'app-booking-confirm-page',
  imports: [CommonModule],
  templateUrl: './booking-confirm.page.html',
})
export class BookingConfirmPage implements OnInit {

  state = inject(BookingStateService);
  router = inject(Router);
  private appointmentService = inject(AppointmentService);

  loading = false;
  errorMsg = '';
  ok = false;

  appointment?: AppointmentResponse;

  ngOnInit() {
    if (!this.state.isReadyForConfirm()) {
      this.router.navigate(['/booking/services']);
    }
  }

  confirm() {
    if (!this.state.isReadyForConfirm()) return;

    this.loading = true;
    this.errorMsg = '';

    const req: CreateAppointmentRequest = {
      businessId: this.state.businessId!,
      barberId: this.state.barberId!,
      serviceId: this.state.serviceId!,
      clientId: this.state.clientId!,
      date: this.state.date!,
      time: this.state.time!
    };

    this.appointmentService.create(req).subscribe({
      next: (res: AppointmentResponse) => {
        this.loading = false;
        this.ok = true;
        this.appointment = res;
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
