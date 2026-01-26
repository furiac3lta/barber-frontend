// src/app/features/booking/confirm/booking-confirm.page.ts

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';

import { BookingStateService } from '../booking-state.service.ts';
import { AuthStateService } from '../../../core/auth/auth-state.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  AppointmentService,
  AppointmentResponse,
  CreateAppointmentRequest
} from '../../../core/services/appointment.service';

@Component({
  standalone: true,
  selector: 'app-booking-confirm-page',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './booking-confirm.page.html',
})
export class BookingConfirmPage implements OnInit {

  state = inject(BookingStateService);
  router = inject(Router);
  authState = inject(AuthStateService);
  private auth = inject(AuthService);
  private appointmentService = inject(AppointmentService);

  loading = false;
  errorMsg = '';
  ok = false;
  phoneError = '';
  emailError = '';

  name = '';
  email = '';
  phone = '';
  password = '';
  reason = '';

  appointment?: AppointmentResponse;

  ngOnInit() {
    if (!this.state.isReadyForConfirm()) {
      this.router.navigate(['/business']);
    }
  }

  confirm() {
    if (!this.state.isReadyForConfirm()) return;
    if (!this.authState.isLoggedIn || !this.authState.userId) {
      this.errorMsg = 'Registrate para confirmar la reserva.';
      return;
    }
    this.state.reason = this.reason.trim() || undefined;
    this.state.clientId = this.authState.userId;
    this.confirmInternal();
  }

  registerAndConfirm() {
    const name = this.name.trim();
    if (!name) {
      this.errorMsg = 'Ingresá tu nombre para continuar.';
      return;
    }
    const email = this.email.trim().toLowerCase();
    if (!this.isValidEmail(email)) {
      this.emailError = 'Ingresá un email válido.';
      return;
    }
    this.emailError = '';
    const phone = this.phone.trim();
    if (!this.isValidPhone(phone)) {
      this.phoneError = 'Usá formato internacional: +549XXXXXXXXXX (sin 0 ni 15).';
      return;
    }
    this.phoneError = '';

    this.loading = true;
    this.errorMsg = '';

    this.auth.register({ email, phone, password: this.password, name })
      .pipe(finalize(() => { this.loading = false; }))
      .subscribe({
        next: () => {
          this.state.clientId = this.authState.userId ?? this.state.clientId;
          this.state.reason = this.reason.trim() || undefined;
          this.confirmInternal();
        },
        error: (err) => {
          this.errorMsg = err?.error?.message ?? 'No se pudo registrar';
        }
      });
  }

  private confirmInternal() {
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
            this.errorMsg = err?.error?.message ?? 'Error reprogramando reserva';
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
      time: this.state.time!,
      reason: this.state.reason ?? null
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
        this.errorMsg = err?.error?.message ?? 'Error creando reserva';
      }
    });
  }

  goHome() {
    this.router.navigate(['/my-appointments']);
  }

  private isValidPhone(phone: string): boolean {
    return /^\+549\d{10}$/.test(phone);
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
