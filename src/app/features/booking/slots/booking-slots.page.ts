import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { AppointmentService } from '../../../core/services/appointment.service';
import { BookingStateService } from '../booking-state.service.ts';

@Component({
  standalone: true,
  imports: [CommonModule],
  templateUrl: './booking-slots.page.html',
})
export class BookingSlotsPage implements OnInit {

  private appointmentService = inject(AppointmentService);
  private router = inject(Router);
  state = inject(BookingStateService);

  slots: string[] = [];

  // 👉 ESTAS PROPIEDADES FALTABAN
  loading = false;
  errorMsg: string | null = null;

  ngOnInit() {
    this.load();
  }

  // 👉 EL TEMPLATE LLAMA A load()
  load() {
    this.loading = true;
    this.errorMsg = null;
    this.slots = [];

    this.appointmentService.getAvailableSlots(
      this.state.businessId!,
      this.state.barberId!,
      this.state.serviceId!,
      this.state.date!
    ).subscribe({
      next: slots => {
        this.slots = slots;
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'No se pudieron cargar los horarios disponibles';
        this.loading = false;
      }
    });
  }

  // 👉 EL TEMPLATE LLAMA A choose(t)
  choose(time: string) {
    this.state.time = time;
    this.router.navigate(['/booking/confirm']);
  }
}
