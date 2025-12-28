import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { BookingStateService } from '../booking-state.service.ts';

@Component({
  standalone: true,
  selector: 'app-booking-date-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-date.page.html',
})
export class BookingDatePage {
  state = inject(BookingStateService);
  router = inject(Router);

  ngOnInit() {
    // Si entran directo, volvemos a servicios
    if (!this.state.isReadyForDate()) {
      this.router.navigate(['/booking/services']);
    }
  }

  onDateChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.state.date = input.value ?? '';
  }

  next() {
    if (!this.state.date) return;
    this.router.navigate(['/booking/slots']);
  }
}
