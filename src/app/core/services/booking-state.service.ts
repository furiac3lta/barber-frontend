import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BookingStateService {

  businessId = 1;
  clientId = 1;

  serviceId?: number;
  serviceName?: string;

  barberId?: number;
  barberName?: string;

  date?: string;
  time?: string;

  reset() {
    this.serviceId = undefined;
    this.barberId = undefined;
    this.date = undefined;
    this.time = undefined;
  }
}
