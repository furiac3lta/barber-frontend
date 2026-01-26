import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AppointmentService, AppointmentResponse } from '../../core/services/appointment.service';
import { ServicesService, ServiceItemDTO, CreateServiceRequest, UpdateServiceRequest } from '../../core/services/service';
import { BarberService, BarberDTO, CreateBarberRequest } from '../../core/services/barber.service';
import { AvailabilityService, AvailabilityItem, AvailabilityException } from '../../core/services/availability.service';
import { AuthStore } from '../../core/auth/auth.store';
import { ActivatedRoute } from '@angular/router';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin.page.html',
})
export class AdminPage {
  private appointmentService = inject(AppointmentService);
  private servicesService = inject(ServicesService);
  private barberService = inject(BarberService);
  private availabilityService = inject(AvailabilityService);
  private store = inject(AuthStore);
  private route = inject(ActivatedRoute);
  authState = inject(AuthStateService);
  private authService = inject(AuthService);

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
  servicePrice: number | null = null;
  serviceBreakMin: number | null = 0;

  barberName = '';
  barberEmail = '';
  barberPhone = '';
  barberPassword = '';

  selectedBarberId: number | null = null;
  selectedAppointmentId: number | null = null;

  editingServiceId: number | null = null;
  editName = '';
  editDurationMin: number | null = null;
  editPrice: number | null = null;
  editBreakMin: number | null = null;

  availabilityDays = [
    { key: 'MONDAY', label: 'Lunes' },
    { key: 'TUESDAY', label: 'Martes' },
    { key: 'WEDNESDAY', label: 'Miércoles' },
    { key: 'THURSDAY', label: 'Jueves' },
    { key: 'FRIDAY', label: 'Viernes' },
    { key: 'SATURDAY', label: 'Sábado' },
    { key: 'SUNDAY', label: 'Domingo' },
  ];
  availabilityForm: Record<string, { start: string; end: string; start2: string; end2: string; split: boolean }> = {
    MONDAY: { start: '', end: '', start2: '', end2: '', split: false },
    TUESDAY: { start: '', end: '', start2: '', end2: '', split: false },
    WEDNESDAY: { start: '', end: '', start2: '', end2: '', split: false },
    THURSDAY: { start: '', end: '', start2: '', end2: '', split: false },
    FRIDAY: { start: '', end: '', start2: '', end2: '', split: false },
    SATURDAY: { start: '', end: '', start2: '', end2: '', split: false },
    SUNDAY: { start: '', end: '', start2: '', end2: '', split: false },
  };
  availabilityLoading = false;
  availabilitySaving = false;
  availabilityError = '';
  exceptionDate = '';
  exceptionClosed = false;
  exceptionStart = '';
  exceptionEnd = '';
  exceptionSaving = false;
  exceptionLoading = false;
  exceptionError = '';
  recentExceptions: AvailabilityException[] = [];

  editingBarberServicesId: number | null = null;
  selectedServiceIds: number[] = [];

  // Seguridad
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  passwordLoading = false;
  passwordMsg = '';

  resetEmail = '';
  resetPhone = '';
  resetNewPassword = '';
  resetConfirmPassword = '';
  resetLoading = false;
  resetMsg = '';

  ngOnInit() {
    this.ensureAvailabilityForm();
    this.route.queryParamMap.subscribe(params => {
      const businessParam = params.get('businessId');
      const apptParam = params.get('appt');
      const dateParam = params.get('date');

      if (businessParam) {
        const parsed = Number(businessParam);
        this.businessId = Number.isNaN(parsed) ? (this.store.businessId ?? 1) : parsed;
      } else {
        this.businessId = this.store.businessId ?? 1;
      }

      if (dateParam) {
        this.date = dateParam;
      }
      if (apptParam) {
        const parsed = Number(apptParam);
        this.selectedAppointmentId = Number.isNaN(parsed) ? null : parsed;
      } else {
        this.selectedAppointmentId = null;
      }

      this.loadDay();
      this.loadServices();
      this.loadBarbers();
      this.loadAvailability();
    });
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
        this.scrollToSelected();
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
        this.errorDay = err?.error?.message ?? 'Error cancelando reserva';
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
    if (!this.serviceName.trim() || !this.serviceDurationMin || !this.servicePrice || this.servicePrice <= 0) {
      this.errorServices = 'El precio es obligatorio y debe ser mayor a 0';
      return;
    }

    const payload: CreateServiceRequest = {
      name: this.serviceName.trim(),
      durationMin: this.serviceDurationMin,
      price: this.servicePrice,
      breakMin: this.serviceBreakMin ?? 0
    };

    this.loadingServices = true;
    this.errorServices = '';

    this.servicesService.create(this.businessId, payload).subscribe({
      next: () => {
        this.serviceName = '';
        this.serviceDurationMin = 30;
        this.servicePrice = null;
        this.serviceBreakMin = 0;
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

    this.servicesService.toggle(id).subscribe({
      next: () => this.loadServices(),
      error: (err) => {
        this.errorServices = err?.error?.message ?? 'Error desactivando servicio';
        this.loadingServices = false;
      }
    });
  }

  startEdit(service: ServiceItemDTO) {
    this.editingServiceId = service.id;
    this.editName = service.name;
    this.editDurationMin = service.durationMin;
    this.editPrice = service.price;
    this.editBreakMin = service.breakMin ?? 0;
    this.errorServices = '';
  }

  cancelEdit() {
    this.editingServiceId = null;
    this.editName = '';
    this.editDurationMin = null;
    this.editPrice = null;
    this.editBreakMin = null;
  }

  saveEdit(serviceId: number) {
    if (!this.editName.trim() || !this.editDurationMin || !this.editPrice || this.editPrice <= 0) {
      this.errorServices = 'El precio es obligatorio y debe ser mayor a 0';
      return;
    }

    const payload: UpdateServiceRequest = {
      name: this.editName.trim(),
      durationMin: this.editDurationMin,
      price: this.editPrice,
      breakMin: this.editBreakMin ?? 0
    };

    this.loadingServices = true;
    this.errorServices = '';

    this.servicesService.update(serviceId, payload).subscribe({
      next: () => {
        this.cancelEdit();
        this.loadServices();
      },
      error: (err) => {
        this.errorServices = err?.error?.message ?? 'Error actualizando servicio';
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
        this.errorBarbers = err?.error?.message ?? 'Error cargando profesionales';
        this.loadingBarbers = false;
      }
    });
  }

  changeOwnPassword() {
    this.passwordMsg = '';
    if (!this.currentPassword.trim() || !this.newPassword.trim() || !this.confirmPassword.trim()) {
      this.passwordMsg = 'Completá todos los campos';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.passwordMsg = 'Las contraseñas no coinciden';
      return;
    }
    this.passwordLoading = true;
    this.authService.changePassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
      confirmPassword: this.confirmPassword
    }).subscribe({
      next: (res) => {
        this.passwordMsg = res?.message ?? 'Contraseña actualizada';
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.passwordLoading = false;
      },
      error: (err) => {
        this.passwordMsg = err?.error?.message ?? 'No se pudo actualizar la contraseña';
        this.passwordLoading = false;
      }
    });
  }

  resetUserPassword() {
    this.resetMsg = '';
    if (!this.resetNewPassword.trim() || !this.resetConfirmPassword.trim()) {
      this.resetMsg = 'Completá la nueva contraseña';
      return;
    }
    if (!this.resetEmail.trim() && !this.resetPhone.trim()) {
      this.resetMsg = 'Ingresá email o teléfono del usuario';
      return;
    }
    if (this.resetNewPassword !== this.resetConfirmPassword) {
      this.resetMsg = 'Las contraseñas no coinciden';
      return;
    }
    this.resetLoading = true;
    this.authService.resetPassword({
      targetEmail: this.resetEmail.trim() || null,
      targetPhone: this.resetPhone.trim() || null,
      newPassword: this.resetNewPassword,
      confirmPassword: this.resetConfirmPassword
    }).subscribe({
      next: (res) => {
        this.resetMsg = res?.message ?? 'Contraseña reseteada';
        this.resetEmail = '';
        this.resetPhone = '';
        this.resetNewPassword = '';
        this.resetConfirmPassword = '';
        this.resetLoading = false;
      },
      error: (err) => {
        this.resetMsg = err?.error?.message ?? 'No se pudo resetear';
        this.resetLoading = false;
      }
    });
  }

  createBarber() {
    if (!this.barberName.trim() || !this.barberEmail.trim() || !this.barberPhone.trim() || !this.barberPassword.trim()) {
      this.errorBarbers = 'Nombre, email, teléfono y contraseña son obligatorios';
      return;
    }

    const payload: CreateBarberRequest = {
      businessId: this.businessId,
      name: this.barberName.trim(),
      email: this.barberEmail.trim().toLowerCase(),
      phone: this.barberPhone.trim(),
      password: this.barberPassword.trim()
    };

    this.loadingBarbers = true;
    this.errorBarbers = '';

    this.barberService.create(payload).subscribe({
      next: () => {
        this.barberName = '';
        this.barberEmail = '';
        this.barberPhone = '';
        this.barberPassword = '';
        this.loadBarbers();
      },
      error: (err) => {
        this.errorBarbers = err?.error?.message ?? 'Error creando profesional';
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
        this.errorBarbers = err?.error?.message ?? 'Error desactivando profesional';
        this.loadingBarbers = false;
      }
    });
  }

  loadAvailability() {
    this.availabilityLoading = true;
    this.availabilityError = '';

    this.availabilityService.getAvailability(this.businessId).subscribe({
      next: (res: AvailabilityItem[]) => {
        this.ensureAvailabilityForm();
        (res ?? []).forEach(item => {
          const key = typeof item.dayOfWeek === 'string'
            ? item.dayOfWeek
            : this.mapDayIndex(item.dayOfWeek);
          if (!key) return;
          this.availabilityForm[key] = {
            start: item.startTime,
            end: item.endTime,
            start2: item.startTime2 ?? '',
            end2: item.endTime2 ?? '',
            split: Boolean(item.startTime2 && item.endTime2)
          };
        });
        this.availabilityLoading = false;
        this.loadRecentExceptions();
      },
      error: (err) => {
        this.availabilityError = err?.error?.message ?? 'Error cargando horarios';
        this.availabilityLoading = false;
      }
    });
  }

  loadRecentExceptions() {
    this.availabilityService.getRecentExceptions(this.businessId, 5).subscribe({
      next: (res) => {
        this.recentExceptions = res ?? [];
      },
      error: () => {
        this.recentExceptions = [];
      }
    });
  }

  saveAvailability() {
    this.availabilitySaving = true;
    this.availabilityError = '';

    const requests = this.availabilityDays
      .map(day => {
        const entry = this.availabilityForm[day.key];
        if (!entry?.start || !entry?.end) return null;
        if (entry.split && (!entry.start2 || !entry.end2)) return null;
        return this.availabilityService.setAvailability({
          businessId: this.businessId,
          dayOfWeek: day.key,
          startTime: entry.start,
          endTime: entry.end,
          startTime2: entry.split ? entry.start2 : null,
          endTime2: entry.split ? entry.end2 : null
        });
      })
      .filter(Boolean) as any[];

    if (requests.length === 0) {
      this.availabilitySaving = false;
      return;
    }

    forkJoin(requests).subscribe({
      next: () => {
        this.availabilitySaving = false;
        this.loadAvailability();
      },
      error: (err) => {
        this.availabilityError = err?.error?.message ?? 'Error guardando horarios';
        this.availabilitySaving = false;
      }
    });
  }

  loadException() {
    if (!this.exceptionDate) return;
    this.exceptionLoading = true;
    this.exceptionError = '';

    this.availabilityService.getException(this.businessId, this.exceptionDate).pipe(
      catchError((err) => {
        if (err?.status === 404) {
          return of(null);
        }
        this.exceptionError = err?.error?.message ?? 'Error cargando excepción';
        return of(null);
      })
    ).subscribe((res: any) => {
      if (!res) {
        this.exceptionClosed = false;
        this.exceptionStart = '';
        this.exceptionEnd = '';
      } else {
        this.exceptionClosed = Boolean(res.closed);
        this.exceptionStart = res.startTime ?? '';
        this.exceptionEnd = res.endTime ?? '';
      }
      this.exceptionLoading = false;
    });
  }

  saveException() {
    if (!this.exceptionDate) {
      this.exceptionError = 'Seleccioná una fecha';
      return;
    }
    if (!this.exceptionClosed && (!this.exceptionStart || !this.exceptionEnd)) {
      this.exceptionError = 'Completá horario o marcá cerrado';
      return;
    }

    this.exceptionSaving = true;
    this.exceptionError = '';

    this.availabilityService.upsertException({
      businessId: this.businessId,
      date: this.exceptionDate,
      closed: this.exceptionClosed,
      startTime: this.exceptionClosed ? null : this.exceptionStart,
      endTime: this.exceptionClosed ? null : this.exceptionEnd
    }).subscribe({
      next: () => {
        this.exceptionSaving = false;
        this.loadAvailability();
        this.loadRecentExceptions();
      },
      error: (err) => {
        this.exceptionError = err?.error?.message ?? 'Error guardando excepción';
        this.exceptionSaving = false;
      }
    });
  }

  deleteException() {
    if (!this.exceptionDate) return;
    this.exceptionSaving = true;
    this.exceptionError = '';
    this.availabilityService.deleteException(this.businessId, this.exceptionDate).subscribe({
      next: () => {
        this.exceptionSaving = false;
        this.exceptionClosed = false;
        this.exceptionStart = '';
        this.exceptionEnd = '';
        this.loadRecentExceptions();
      },
      error: (err) => {
        this.exceptionError = err?.error?.message ?? 'Error borrando excepción';
        this.exceptionSaving = false;
      }
    });
  }

  selectException(ex: AvailabilityException) {
    this.exceptionDate = ex.date;
    this.loadException();
  }

  startServicesAssign(barber: BarberDTO) {
    this.editingBarberServicesId = barber.id;
    this.selectedServiceIds = [...(barber.serviceIds ?? [])];
  }

  toggleService(serviceId: number) {
    if (this.selectedServiceIds.includes(serviceId)) {
      this.selectedServiceIds = this.selectedServiceIds.filter(id => id !== serviceId);
    } else {
      this.selectedServiceIds = [...this.selectedServiceIds, serviceId];
    }
  }

  saveBarberServices(barberId: number) {
    this.loadingBarbers = true;
    this.errorBarbers = '';

    this.barberService.setServices(barberId, this.selectedServiceIds).subscribe({
      next: () => {
        this.loadingBarbers = false;
        this.editingBarberServicesId = null;
        this.selectedServiceIds = [];
        this.loadBarbers();
      },
      error: (err) => {
        this.errorBarbers = err?.error?.message ?? 'Error guardando servicios del profesional';
        this.loadingBarbers = false;
      }
    });
  }

  private mapDayIndex(day: number): string | null {
    const map = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    return map[day] ?? null;
  }

  private ensureAvailabilityForm() {
    this.availabilityDays.forEach(day => {
      if (!this.availabilityForm[day.key]) {
        this.availabilityForm[day.key] = { start: '', end: '', start2: '', end2: '', split: false };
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

  private scrollToSelected() {
    if (!this.selectedAppointmentId) return;
    setTimeout(() => {
      const el = document.getElementById(`appt-${this.selectedAppointmentId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 0);
  }
}
