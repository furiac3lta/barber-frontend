import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { BookingStateService } from '../booking.state';
import { AppointmentService } from '../../../core/services/appointment.service';

@Component({
  standalone: true,
  selector: 'app-booking-slots-page',
  imports: [CommonModule],
  templateUrl: './booking-slots.page.html',
})
export class BookingSlotsPage {
  state = inject(BookingStateService);
  router = inject(Router);

  private appointmentService = inject(AppointmentService);

  slots: string[] = [];
  loading = false;
  errorMsg = '';

  ngOnInit() {
    if (!this.state.isReadyForSlots()) {
      this.router.navigate(['/booking/services']);
      return;
    }
    this.load();
  }

  load() {
    this.loading = true;
    this.errorMsg = '';

    this.appointmentService.getAvailableSlots(
      this.state.businessId,
      this.state.serviceId!,  // safe por isReadyForSlots()
      this.state.date
    ).subscribe({
      next: (s: string[]) => {
        this.slots = s ?? [];
        this.loading = false;
      },
      error: (err: any) => {
        this.errorMsg = err?.error?.message ?? 'Error cargando horarios';
        this.loading = false;
      }
    });
  }

  choose(time: string) {
    this.state.time = time;
    this.router.navigate(['/booking/confirm']);
  }
}
