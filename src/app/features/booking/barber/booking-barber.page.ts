import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BarberService, BarberDTO } from '../../../core/services/barber.service';
import { BookingStateService } from '../booking-state.service.ts';

@Component({
  standalone: true,
  selector: 'app-booking-barber-page',
  imports: [CommonModule],
  templateUrl: './booking-barber.page.html',
})
export class BookingBarberPage implements OnInit {

  private barberService = inject(BarberService);
  private router = inject(Router);
  state = inject(BookingStateService);

  barbers: BarberDTO[] = [];
  loading = true;
  error = '';

  ngOnInit() {
    const businessId = this.state.businessId;
    if (!businessId) {
      this.router.navigate(['/business']);
      return;
    }

    this.barberService
      .getByBusiness(businessId, this.state.serviceId ?? undefined)
      .subscribe({
        next: res => {
          this.barbers = res;
          this.loading = false;
        },
        error: () => {
          this.error = 'No se pudieron cargar los profesionales';
          this.loading = false;
        }
      });
  }

  select(barber: BarberDTO) {
    this.state.barberId = barber.id;
    this.state.barberName = barber.name;
    this.router.navigate(['/booking/date']);
  }
}
