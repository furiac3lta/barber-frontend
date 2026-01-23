import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DatePickerModule } from 'primeng/datepicker';

import { BookingStateService } from '../booking-state.service.ts';

@Component({
  standalone: true,
  selector: 'app-booking-date-page',
  imports: [CommonModule, FormsModule, DatePickerModule],
  templateUrl: './booking-date.page.html',
})
export class BookingDatePage {
  state = inject(BookingStateService);
  router = inject(Router);
  dateModel: Date | null = null;

  ngOnInit() {
    // Si entran directo, volvemos a servicios
    if (!this.state.isReadyForDate()) {
      this.router.navigate(['/booking/services']);
    }
    if (this.state.date) {
      const parsed = new Date(`${this.state.date}T00:00:00`);
      this.dateModel = isNaN(parsed.getTime()) ? null : parsed;
    }
  }

  onDateSelect(value: Date | null) {
    if (!value) {
      this.state.date = '';
      return;
    }
    this.state.date = this.formatDate(value);
  }

  next() {
    if (!this.state.date) return;
    this.router.navigate(['/booking/slots']);
  }

  private formatDate(d: Date): string {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }
}
