import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  SuperAdminService,
  AdminUserDTO,
  CreateAdminRequest,
  UpdateBusinessRequest,
  UpdateAdminRequest,
} from '../../core/services/super-admin.service';
import { BusinessDTO, CreateBusinessRequest } from '../../core/services/business';
import { AvailabilityService, AvailabilityItem, AvailabilityException } from '../../core/services/availability.service';
import { BarberService, BarberDTO, CreateBarberRequest } from '../../core/services/barber.service';
import { ServicesService, ServiceItemDTO } from '../../core/services/service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './super-admin.page.html',
})
export class SuperAdminPage implements OnInit {
  private api = inject(SuperAdminService);
  private router = inject(Router);
  private availabilityService = inject(AvailabilityService);
  private barberService = inject(BarberService);
  private servicesService = inject(ServicesService);

  businesses: BusinessDTO[] = [];
  admins: AdminUserDTO[] = [];

  loadingBusinesses = false;
  loadingAdmins = false;
  businessError = '';
  adminError = '';

  name = '';
  description = '';
  phone = '';
  address = '';
  creatingBusiness = false;
  createBusinessError = '';

  editingBusinessId: number | null = null;
  editName = '';
  editDescription = '';
  editPhone = '';
  editAddress = '';
  editingBusiness = false;

  adminName = '';
  adminEmail = '';
  adminPhone = '';
  adminPassword = '';
  adminBusinessId: number | null = null;
  creatingAdmin = false;
  createAdminError = '';
  editingAdminId: number | null = null;
  editAdminName = '';
  editAdminEmail = '';
  editAdminPhone = '';
  editAdminPassword = '';
  editAdminBusinessId: number | null = null;
  editingAdmin = false;
  editAdminError = '';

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
  availabilityBusinessId: number | null = null;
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

  barbers: BarberDTO[] = [];
  services: ServiceItemDTO[] = [];
  staffBusinessId: number | null = null;
  barberName = '';
  barberEmail = '';
  barberPhone = '';
  barberPassword = '';
  creatingBarber = false;
  barberError = '';
  editingBarberServicesId: number | null = null;
  selectedServiceIds: number[] = [];

  ngOnInit() {
    this.loadBusinesses();
    this.loadAdmins();
    this.ensureAvailabilityForm();
  }

  loadBusinesses() {
    this.loadingBusinesses = true;
    this.businessError = '';

    this.api.listBusinesses().subscribe({
      next: (res) => {
        this.businesses = res ?? [];
        this.loadingBusinesses = false;
        if (this.businesses.length > 0) {
          if (!this.adminBusinessId) this.adminBusinessId = this.businesses[0].id;
          if (!this.availabilityBusinessId) this.availabilityBusinessId = this.businesses[0].id;
          if (!this.staffBusinessId) this.staffBusinessId = this.businesses[0].id;
        }
        if (this.availabilityBusinessId) {
          this.loadAvailability();
        }
        if (this.staffBusinessId) {
          this.loadStaffData();
        }
      },
      error: (err) => {
        this.businessError = err?.error?.message ?? 'Error cargando negocios';
        this.loadingBusinesses = false;
      }
    });
  }

  createBusiness() {
    if (!this.name.trim() || !this.phone.trim()) {
      this.createBusinessError = 'Nombre y teléfono son obligatorios';
      return;
    }

    const payload: CreateBusinessRequest = {
      name: this.name.trim(),
      description: this.description.trim() || null,
      phone: this.phone.trim(),
      address: this.address.trim() || null
    };

    this.creatingBusiness = true;
    this.createBusinessError = '';

    this.api.createBusiness(payload).subscribe({
      next: () => {
        this.name = '';
        this.description = '';
        this.phone = '';
        this.address = '';
        this.creatingBusiness = false;
        this.loadBusinesses();
      },
      error: (err) => {
        this.createBusinessError = err?.error?.message ?? 'Error creando negocio';
        this.creatingBusiness = false;
      }
    });
  }

  startEdit(business: BusinessDTO) {
    this.editingBusinessId = business.id;
    this.editName = business.name;
    this.editDescription = business.description ?? '';
    this.editPhone = business.phone;
    this.editAddress = business.address ?? '';
    this.createBusinessError = '';
  }

  cancelEdit() {
    this.editingBusinessId = null;
    this.editName = '';
    this.editDescription = '';
    this.editPhone = '';
    this.editAddress = '';
  }

  saveEdit(id: number) {
    if (!this.editName.trim() || !this.editPhone.trim()) {
      this.createBusinessError = 'Nombre y teléfono son obligatorios';
      return;
    }

    const payload: UpdateBusinessRequest = {
      name: this.editName.trim(),
      description: this.editDescription.trim() || null,
      phone: this.editPhone.trim(),
      address: this.editAddress.trim() || null
    };

    this.editingBusiness = true;
    this.createBusinessError = '';

    this.api.updateBusiness(id, payload).subscribe({
      next: () => {
        this.editingBusiness = false;
        this.cancelEdit();
        this.loadBusinesses();
      },
      error: (err) => {
        this.createBusinessError = err?.error?.message ?? 'Error actualizando negocio';
        this.editingBusiness = false;
      }
    });
  }

  deactivateBusiness(id: number) {
    this.editingBusiness = true;
    this.businessError = '';
    this.api.deactivateBusiness(id).subscribe({
      next: () => {
        this.editingBusiness = false;
        this.loadBusinesses();
      },
      error: (err) => {
        this.businessError = err?.error?.message ?? 'Error desactivando negocio';
        this.editingBusiness = false;
      }
    });
  }

  activateBusiness(id: number) {
    this.editingBusiness = true;
    this.businessError = '';
    this.api.activateBusiness(id).subscribe({
      next: () => {
        this.editingBusiness = false;
        this.loadBusinesses();
      },
      error: (err) => {
        this.businessError = err?.error?.message ?? 'Error activando negocio';
        this.editingBusiness = false;
      }
    });
  }

  loadAdmins() {
    this.loadingAdmins = true;
    this.adminError = '';

    this.api.listAdmins().subscribe({
      next: (res) => {
        this.admins = res ?? [];
        this.loadingAdmins = false;
      },
      error: (err) => {
        this.adminError = err?.error?.message ?? 'Error cargando admins';
        this.loadingAdmins = false;
      }
    });
  }

  createAdmin() {
    if (!this.adminName.trim() || !this.adminEmail.trim() || !this.adminPhone.trim() || !this.adminPassword.trim()) {
      this.createAdminError = 'Nombre, email, teléfono y contraseña son obligatorios';
      return;
    }
    if (!this.adminBusinessId) {
      this.createAdminError = 'Seleccioná un negocio';
      return;
    }

    const payload: CreateAdminRequest = {
      name: this.adminName.trim(),
      email: this.adminEmail.trim().toLowerCase(),
      phone: this.adminPhone.trim(),
      password: this.adminPassword.trim(),
      businessId: this.adminBusinessId
    };

    this.creatingAdmin = true;
    this.createAdminError = '';

    this.api.createAdmin(payload).subscribe({
      next: () => {
        this.adminName = '';
        this.adminEmail = '';
        this.adminPhone = '';
        this.adminPassword = '';
        this.creatingAdmin = false;
        this.loadAdmins();
      },
      error: (err) => {
        this.createAdminError = err?.error?.message ?? 'Error creando admin';
        this.creatingAdmin = false;
      }
    });
  }

  loadAvailability() {
    if (!this.availabilityBusinessId) return;
    this.availabilityLoading = true;
    this.availabilityError = '';

    this.availabilityService.getAvailability(this.availabilityBusinessId).subscribe({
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
    if (!this.availabilityBusinessId) return;
    this.availabilityService.getRecentExceptions(this.availabilityBusinessId, 5).subscribe({
      next: (res) => {
        this.recentExceptions = res ?? [];
      },
      error: () => {
        this.recentExceptions = [];
      }
    });
  }

  loadException() {
    if (!this.availabilityBusinessId || !this.exceptionDate) return;
    this.exceptionLoading = true;
    this.exceptionError = '';

    this.availabilityService.getException(this.availabilityBusinessId, this.exceptionDate).pipe(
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
    if (!this.availabilityBusinessId || !this.exceptionDate) {
      this.exceptionError = 'Seleccioná negocio y fecha';
      return;
    }
    if (!this.exceptionClosed && (!this.exceptionStart || !this.exceptionEnd)) {
      this.exceptionError = 'Completá horario o marcá cerrado';
      return;
    }

    this.exceptionSaving = true;
    this.exceptionError = '';

    this.availabilityService.upsertException({
      businessId: this.availabilityBusinessId,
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
    if (!this.availabilityBusinessId || !this.exceptionDate) return;
    this.exceptionSaving = true;
    this.exceptionError = '';
    this.availabilityService.deleteException(this.availabilityBusinessId, this.exceptionDate).subscribe({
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

  saveAvailability() {
    if (!this.availabilityBusinessId) return;
    this.availabilitySaving = true;
    this.availabilityError = '';

    const businessId = this.availabilityBusinessId;
    if (!businessId) {
      this.availabilitySaving = false;
      return;
    }

    const requests = this.availabilityDays
      .map(day => {
        const entry = this.availabilityForm[day.key];
        if (!entry?.start || !entry?.end) return null;
        if (entry.split && (!entry.start2 || !entry.end2)) return null;
        return this.availabilityService.setAvailability({
          businessId,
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

  loadStaffData() {
    if (!this.staffBusinessId) return;
    this.loadBarbers();
    this.loadServices();
  }

  loadBarbers() {
    if (!this.staffBusinessId) return;
    this.barberError = '';
    this.barberService.getByBusiness(this.staffBusinessId, undefined, true).subscribe({
      next: (res) => {
        this.barbers = res ?? [];
      },
      error: (err) => {
        this.barberError = err?.error?.message ?? 'Error cargando profesionales';
      }
    });
  }

  loadServices() {
    if (!this.staffBusinessId) return;
    this.servicesService.getByBusiness(this.staffBusinessId).subscribe({
      next: (res) => {
        this.services = res ?? [];
      },
      error: () => {
        this.services = [];
      }
    });
  }

  createBarber() {
    if (!this.staffBusinessId) {
      this.barberError = 'Seleccioná un negocio';
      return;
    }
    if (!this.barberName.trim() || !this.barberEmail.trim() || !this.barberPhone.trim() || !this.barberPassword.trim()) {
      this.barberError = 'Nombre, email, teléfono y contraseña son obligatorios';
      return;
    }
    const payload: CreateBarberRequest = {
      businessId: this.staffBusinessId,
      name: this.barberName.trim(),
      email: this.barberEmail.trim().toLowerCase(),
      phone: this.barberPhone.trim(),
      password: this.barberPassword.trim()
    };
    this.creatingBarber = true;
    this.barberError = '';
    this.barberService.create(payload).subscribe({
      next: () => {
        this.barberName = '';
        this.barberEmail = '';
        this.barberPhone = '';
        this.barberPassword = '';
        this.creatingBarber = false;
        this.loadBarbers();
      },
      error: (err) => {
        this.barberError = err?.error?.message ?? 'Error creando profesional';
        this.creatingBarber = false;
      }
    });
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
    this.barberService.setServices(barberId, this.selectedServiceIds).subscribe({
      next: () => {
        this.editingBarberServicesId = null;
        this.selectedServiceIds = [];
        this.loadBarbers();
      },
      error: (err) => {
        this.barberError = err?.error?.message ?? 'Error guardando servicios del profesional';
      }
    });
  }

  deactivateBarber(barberId: number) {
    this.barberService.deactivate(barberId).subscribe({
      next: () => this.loadBarbers(),
      error: (err) => {
        this.barberError = err?.error?.message ?? 'Error desactivando profesional';
      }
    });
  }

  activateBarber(barberId: number) {
    this.barberService.activate(barberId).subscribe({
      next: () => this.loadBarbers(),
      error: (err) => {
        this.barberError = err?.error?.message ?? 'Error activando profesional';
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

  manageBusinessServices(business: BusinessDTO) {
    this.router.navigate(['/admin'], { queryParams: { businessId: business.id } });
  }

  startAdminEdit(admin: AdminUserDTO) {
    this.editingAdminId = admin.id;
    this.editAdminName = admin.name;
    this.editAdminEmail = admin.email;
    this.editAdminPhone = admin.phone;
    this.editAdminPassword = '';
    this.editAdminBusinessId = admin.businessId;
    this.editAdminError = '';
  }

  cancelAdminEdit() {
    this.editingAdminId = null;
    this.editAdminName = '';
    this.editAdminEmail = '';
    this.editAdminPhone = '';
    this.editAdminPassword = '';
    this.editAdminBusinessId = null;
  }

  saveAdminEdit(id: number) {
    if (!this.editAdminName.trim() || !this.editAdminEmail.trim() || !this.editAdminPhone.trim()) {
      this.editAdminError = 'Nombre, email y teléfono son obligatorios';
      return;
    }
    if (!this.editAdminBusinessId) {
      this.editAdminError = 'Seleccioná un negocio';
      return;
    }

    const payload: UpdateAdminRequest = {
      name: this.editAdminName.trim(),
      email: this.editAdminEmail.trim().toLowerCase(),
      phone: this.editAdminPhone.trim(),
      password: this.editAdminPassword.trim() || null,
      businessId: this.editAdminBusinessId
    };

    this.editingAdmin = true;
    this.editAdminError = '';

    this.api.updateAdmin(id, payload).subscribe({
      next: () => {
        this.editingAdmin = false;
        this.cancelAdminEdit();
        this.loadAdmins();
      },
      error: (err) => {
        this.editAdminError = err?.error?.message ?? 'Error actualizando admin';
        this.editingAdmin = false;
      }
    });
  }

  deactivateAdmin(id: number) {
    this.editingAdmin = true;
    this.adminError = '';
    this.api.deactivateAdmin(id).subscribe({
      next: (res) => {
        this.editingAdmin = false;
        if (res) this.upsertAdmin(res);
        this.loadAdmins();
      },
      error: (err) => {
        this.adminError = err?.error?.message ?? 'Error desactivando admin';
        this.editingAdmin = false;
      }
    });
  }

  activateAdmin(id: number) {
    this.editingAdmin = true;
    this.adminError = '';
    this.api.activateAdmin(id).subscribe({
      next: (res) => {
        this.editingAdmin = false;
        if (res) this.upsertAdmin(res);
        this.loadAdmins();
      },
      error: (err) => {
        this.adminError = err?.error?.message ?? 'Error activando admin';
        this.editingAdmin = false;
      }
    });
  }

  private upsertAdmin(admin: AdminUserDTO) {
    const idx = this.admins.findIndex(a => a.id === admin.id);
    if (idx === -1) {
      this.admins = [admin, ...this.admins];
      return;
    }
    const next = [...this.admins];
    next[idx] = { ...next[idx], ...admin };
    this.admins = next;
  }
}
