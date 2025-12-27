import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { ServicesService, ServiceItemDTO } from '../../../core/services/service';
import { BookingStateService } from '../booking.state';

@Component({
  standalone: true,
  selector: 'app-booking-services-page',
  imports: [CommonModule],
  templateUrl: './booking-services.page.html',
})
export class BookingServicesPage {
  private servicesService = inject(ServicesService);
  private router = inject(Router);
  state = inject(BookingStateService);

  services: ServiceItemDTO[] = [];
  loading = false;
  errorMsg = '';

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.errorMsg = '';

    this.servicesService.getByBusiness(this.state.businessId).subscribe({
      next: (s: ServiceItemDTO[]) => {
        this.services = s ?? [];
        this.loading = false;
      },
      error: (err: any) => {
        this.errorMsg = err?.error?.message ?? 'Error cargando servicios';
        this.loading = false;
      }
    });
  }

  select(service: ServiceItemDTO) {
    this.state.serviceId = service.id;
    this.state.serviceName = service.name;
    this.router.navigate(['/booking/date']);
  }
}
