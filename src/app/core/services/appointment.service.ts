import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG, AppConfig } from '../config/app.config';

export interface CreateAppointmentRequest {
  businessId: number;
  barberId: number;          // ✅ AGREGADO (no rompe nada)
  serviceId: number;
  clientId: number;
  date: string;              // yyyy-MM-dd
  time: string;              // HH:mm
  reason?: string | null;
}

export interface AppointmentResponse {
  id: number;
  date: string;
  time: string;
  endTime?: string;
  status: 'RESERVED' | 'CANCELED' | 'ATTENDED';
  clientId: number;
  clientName: string;
  clientPhone: string;
  barberId?: number;
  barberName?: string;
  serviceId: number;
  serviceName: string;
  serviceDurationMin: number;
  reason?: string | null;
}

export interface RescheduleAppointmentRequest {
  date: string;
  time: string;
}

@Injectable({ providedIn: 'root' })
export class AppointmentService {

  private readonly api: string;

  constructor(
    private http: HttpClient,
    @Inject(APP_CONFIG) config: AppConfig
  ) {
    this.api = `${config.apiUrl}/appointments`;
  }

  create(
    payload: CreateAppointmentRequest
  ): Observable<AppointmentResponse> {
    return this.http.post<AppointmentResponse>(this.api, payload);
  }

  getAvailableSlots(
    businessId: number,
    barberId: number,
    serviceId: number,
    date: string
  ): Observable<string[]> {
    return this.http.get<string[]>(`${this.api}/slots`, {
      params: {
        businessId,
        barberId,
        serviceId,
        date
      }
    });
  }

  getByDay(
    businessId: number,
    date: string
  ): Observable<AppointmentResponse[]> {

    const params = new HttpParams()
      .set('businessId', businessId.toString())
      .set('date', date);

    return this.http.get<AppointmentResponse[]>(
      `${this.api}/day`,
      { params }
    );
  }

  getWeek(
    businessId: number,
    date: string
  ): Observable<Record<string, AppointmentResponse[]>> {
    const params = new HttpParams()
      .set('businessId', businessId.toString())
      .set('date', date);

    return this.http.get<Record<string, AppointmentResponse[]>>(
      `${this.api}/week`,
      { params }
    );
  }

  getMy(): Observable<AppointmentResponse[]> {
    return this.http.get<AppointmentResponse[]>(`${this.api}/my`);
  }

  cancel(id: number): Observable<void> {
    return this.http.put<void>(`${this.api}/${id}/cancel`, {});
  }

  attend(id: number): Observable<void> {
    return this.http.put<void>(`${this.api}/${id}/attend`, {});
  }

  reschedule(id: number, payload: RescheduleAppointmentRequest): Observable<AppointmentResponse> {
    return this.http.put<AppointmentResponse>(`${this.api}/${id}/reschedule`, payload);
  }

  getByPhone(phone: string): Observable<AppointmentResponse[]> {
    return this.http.get<AppointmentResponse[]>(
      `${this.api}/by-phone`,
      { params: { phone } }
    );
  }
}
