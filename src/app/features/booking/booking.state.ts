import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BookingStateService {
  businessId = 1;

  serviceId: number | null = null;
  serviceName = '';

  date: string = '';  // yyyy-MM-dd
  time: string = '';  // HH:mm

  // Por ahora fijo (porque tu backend create pide clientId)
  // Después lo hacemos por teléfono / auto-crear cliente.
  clientId = 1;

  reset() {
    this.serviceId = null;
    this.serviceName = '';
    this.date = '';
    this.time = '';
  }

  isReadyForDate() {
    return !!this.serviceId;
  }

  isReadyForSlots() {
    return !!this.serviceId && !!this.date;
  }

  isReadyForConfirm() {
    return !!this.serviceId && !!this.date && !!this.time;
  }
}
