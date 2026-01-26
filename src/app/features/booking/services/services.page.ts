import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ServicesService,
  ServiceItemDTO,
  CreateServiceRequest
} from '../../../core/services/service';

@Component({
  standalone: true,
  selector: 'app-services-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './services.page.html',
  styleUrls: ['./services.page.scss'],
})
export class ServicesPage {
  private servicesService = inject(ServicesService);

  businessId = 1;

  services: ServiceItemDTO[] = [];

  // form
  name = '';
  durationMin: number | null = 30;
  price: number | null = null;
  breakMin: number | null = 0;

  loading = false;
  errorMsg = '';

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.errorMsg = '';

    this.servicesService.getByBusiness(this.businessId).subscribe({
      next: (services: ServiceItemDTO[]) => {
        this.services = services;
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = err?.error?.message ?? 'Error cargando servicios';
        this.loading = false;
      }
    });
  }

  create() {
    if (!this.name.trim() || !this.durationMin || !this.price || this.price <= 0) {
      this.errorMsg = 'El precio es obligatorio y debe ser mayor a 0';
      return;
    }

    const payload: CreateServiceRequest = {
      name: this.name.trim(),
      durationMin: this.durationMin,
      price: this.price,
      breakMin: this.breakMin ?? 0
    };

    this.loading = true;
    this.errorMsg = '';

    this.servicesService.create(this.businessId, payload).subscribe({
      next: () => {
        this.name = '';
        this.durationMin = 30;
        this.price = null;
        this.breakMin = 0;
        this.load();
      },
      error: (err) => {
        this.errorMsg = err?.error?.message ?? 'Error creando servicio';
        this.loading = false;
      }
    });
  }

  deactivate(id: number) {
    this.loading = true;
    this.errorMsg = '';

    this.servicesService.deactivate(id).subscribe({
      next: () => this.load(),
      error: (err) => {
        this.errorMsg = err?.error?.message ?? 'Error desactivando';
        this.loading = false;
      }
    });
  }
}
