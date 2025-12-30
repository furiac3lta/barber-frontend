// src/app/features/booking/confirm/booking-confirm.page.ts

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { BookingStateService } from '../booking-state.service.ts';
import { AuthStateService } from '../../../core/auth/auth-state.service';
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
  authState = inject(AuthStateService);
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
    if (!this.authState.isLoggedIn || !this.authState.userId) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/booking/confirm' } });
      return;
    }
    this.state.clientId = this.authState.userId;

    this.loading = true;
    this.errorMsg = '';

    if (!this.state.rescheduleAppointmentId) {
      const storedId = sessionStorage.getItem('rescheduleAppointmentId');
      if (storedId) this.state.rescheduleAppointmentId = Number(storedId);
    }

    if (this.state.rescheduleAppointmentId) {
      this.appointmentService
        .reschedule(this.state.rescheduleAppointmentId, {
          date: this.state.date!,
          time: this.state.time!
        })
        .subscribe({
          next: (res: AppointmentResponse) => {
            this.loading = false;
            this.ok = true;
            this.appointment = res;
            this.state.reset();
          },
          error: (err) => {
            this.loading = false;
            this.errorMsg = err?.error?.message ?? 'Error reprogramando turno';
          }
        });
      return;
    }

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
    this.router.navigate(['/my-appointments']);
  }
}
