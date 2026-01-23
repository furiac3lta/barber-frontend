import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BookingStateService } from '../booking-state.service.ts';
import { BookingApiService } from '../booking-api.service.js';

@Component({
  standalone: true,
  selector: 'app-booking-services',
  imports: [CommonModule],
  templateUrl: './booking-services.page.html',
})
export class BookingServicesPage implements OnInit {

  services: any[] = [];
  loading = false;
  errorMsg = '';

  constructor(
    public state: BookingStateService,
    private api: BookingApiService,
    private router: Router
  ) {}

  ngOnInit() {
    if (!this.state.businessId) {
      this.router.navigate(['/business']);
      return;
    }
    this.load();
  }

  load() {
    this.loading = true;

    this.api.getServices(this.state.businessId!)
      .subscribe({
        next: (res: any[]) => {
          this.services = res;
          this.loading = false;
        },
        error: () => {
          this.errorMsg = 'No se pudieron cargar los servicios';
          this.loading = false;
        }
      });
  }

  select(service: any) {
    this.state.serviceId = service.id;
    this.state.serviceName = service.name;
    this.state.serviceDuration = service.durationMin;
    const nextRoute = this.state.barberId ? '/booking/date' : '/booking/barber';
    this.router.navigate([nextRoute]);
  }
}
