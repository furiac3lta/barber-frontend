import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppointmentService, AppointmentResponse } from '../../core/services/appointment.service';
import { ServicesService, ServiceItemDTO, CreateServiceRequest } from '../../core/services/service';
import { BarberService, BarberDTO, CreateBarberRequest } from '../../core/services/barber.service';
import { AuthStore } from '../../core/auth/auth.store';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.page.html',
})
export class AdminPage {
  private appointmentService = inject(AppointmentService);
  private servicesService = inject(ServicesService);
  private barberService = inject(BarberService);
  private store = inject(AuthStore);

  businessId = this.store.businessId ?? 1;

  date = this.today();
  loadingDay = false;
  errorDay = '';
  dayAppointments: AppointmentResponse[] = [];

  services: ServiceItemDTO[] = [];
  barbers: BarberDTO[] = [];

  loadingServices = false;
  loadingBarbers = false;
  errorServices = '';
  errorBarbers = '';

  serviceName = '';
  serviceDurationMin: number | null = 30;

  barberName = '';

  selectedBarberId: number | null = null;

  ngOnInit() {
    this.loadDay();
    this.loadServices();
    this.loadBarbers();
  }

  private today(): string {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  loadDay() {
    this.loadingDay = true;
    this.errorDay = '';
    this.dayAppointments = [];

    this.appointmentService.getByDay(this.businessId, this.date).subscribe({
      next: (res) => {
        this.dayAppointments = res ?? [];
        this.loadingDay = false;
      },
      error: (err) => {
        this.errorDay = err?.error?.message ?? 'Error cargando agenda';
        this.loadingDay = false;
      }
    });
  }

  get appointmentsByBarber(): AppointmentResponse[] {
    if (!this.selectedBarberId) return [];
    const selected = this.barbers.find(b => b.id === this.selectedBarberId);
    return this.dayAppointments.filter(a => {
      if (a.barberId != null) return a.barberId === this.selectedBarberId;
      if (!selected?.name) return false;
      return a.barberName === selected.name;
    });
  }

  attend(id: number) {
    this.appointmentService.attend(id).subscribe({
      next: () => this.loadDay(),
      error: (err) => {
        this.errorDay = err?.error?.message ?? 'Error marcando como atendido';
      }
    });
  }

  cancel(id: number) {
    this.appointmentService.cancel(id).subscribe({
      next: () => this.loadDay(),
      error: (err) => {
        this.errorDay = err?.error?.message ?? 'Error cancelando turno';
      }
    });
  }

  loadServices() {
    this.loadingServices = true;
    this.errorServices = '';

    this.servicesService.getByBusiness(this.businessId).subscribe({
      next: (res) => {
        this.services = res;
        this.loadingServices = false;
      },
      error: (err) => {
        this.errorServices = err?.error?.message ?? 'Error cargando servicios';
        this.loadingServices = false;
      }
    });
  }

  createService() {
    if (!this.serviceName.trim() || !this.serviceDurationMin) return;

    const payload: CreateServiceRequest = {
      businessId: this.businessId,
      name: this.serviceName.trim(),
      durationMin: this.serviceDurationMin
    };

    this.loadingServices = true;
    this.errorServices = '';

    this.servicesService.create(payload).subscribe({
      next: () => {
        this.serviceName = '';
        this.serviceDurationMin = 30;
        this.loadServices();
      },
      error: (err) => {
        this.errorServices = err?.error?.message ?? 'Error creando servicio';
        this.loadingServices = false;
      }
    });
  }

  deactivateService(id: number) {
    this.loadingServices = true;
    this.errorServices = '';

    this.servicesService.deactivate(id).subscribe({
      next: () => this.loadServices(),
      error: (err) => {
        this.errorServices = err?.error?.message ?? 'Error desactivando servicio';
        this.loadingServices = false;
      }
    });
  }

  loadBarbers() {
    this.loadingBarbers = true;
    this.errorBarbers = '';

    this.barberService.getByBusiness(this.businessId).subscribe({
      next: (res) => {
        this.barbers = res;
        this.loadingBarbers = false;
      },
      error: (err) => {
        this.errorBarbers = err?.error?.message ?? 'Error cargando barberos';
        this.loadingBarbers = false;
      }
    });
  }

  createBarber() {
    if (!this.barberName.trim()) return;

    const payload: CreateBarberRequest = {
      businessId: this.businessId,
      name: this.barberName.trim()
    };

    this.loadingBarbers = true;
    this.errorBarbers = '';

    this.barberService.create(payload).subscribe({
      next: () => {
        this.barberName = '';
        this.loadBarbers();
      },
      error: (err) => {
        this.errorBarbers = err?.error?.message ?? 'Error creando barbero';
        this.loadingBarbers = false;
      }
    });
  }

  deactivateBarber(id: number) {
    this.loadingBarbers = true;
    this.errorBarbers = '';

    this.barberService.deactivate(id).subscribe({
      next: () => this.loadBarbers(),
      error: (err) => {
        this.errorBarbers = err?.error?.message ?? 'Error desactivando barbero';
        this.loadingBarbers = false;
      }
    });
  }

  badge(status: string) {
    switch (status) {
      case 'RESERVED': return 'bg-black text-white';
      case 'CANCELED': return 'bg-red-600 text-white';
      case 'ATTENDED': return 'bg-emerald-600 text-white';
      default: return 'bg-neutral-200 text-neutral-900';
    }
  }
}
