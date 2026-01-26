import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BookingStateService {

  // 🔒 fijos
  businessId: number | null = null;
  clientId = 1;

  // 🔁 flujo
  serviceId?: number;
  serviceName?: string;
  serviceDuration?: number;

  barberId?: number;
  barberName?: string;

  date?: string;
  time?: string;
  reason?: string;
  rescheduleAppointmentId?: number;

  // ======================
  // VALIDACIONES DE FLUJO
  // ======================

  isReadyForDate(): boolean {
    return !!this.serviceId && !!this.barberId;
  }

  isReadyForSlots(): boolean {
    return this.isReadyForDate() && !!this.date;
  }

  isReadyForConfirm(): boolean {
    return (
      !!this.businessId &&
      !!this.clientId &&
      !!this.serviceId &&
      !!this.barberId &&
      !!this.date &&
      !!this.time
    );
  }

  reset() {
    this.serviceId = undefined;
    this.serviceName = undefined;
    this.serviceDuration = undefined;
    this.barberId = undefined;
    this.barberName = undefined;
    this.date = undefined;
    this.time = undefined;
    this.reason = undefined;
    this.rescheduleAppointmentId = undefined;
    sessionStorage.removeItem('rescheduleAppointmentId');
  }
}
