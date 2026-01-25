import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG, AppConfig } from '../config/app.config';

export interface AvailabilityItem {
  dayOfWeek: number | string;
  startTime: string;
  endTime: string;
  startTime2?: string | null;
  endTime2?: string | null;
}

export interface AvailabilityException {
  date: string;
  closed?: boolean;
  startTime?: string | null;
  endTime?: string | null;
}

export interface AvailabilityRequest {
  businessId: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  startTime2?: string | null;
  endTime2?: string | null;
}

@Injectable({ providedIn: 'root' })
export class AvailabilityService {
  private readonly availabilityUrl: string;
  private readonly exceptionUrl: string;

  constructor(
    private http: HttpClient,
    @Inject(APP_CONFIG) config: AppConfig
  ) {
    this.availabilityUrl = `${config.apiUrl}/availability`;
    this.exceptionUrl = `${config.apiUrl}/availability-exceptions`;
  }

  getAvailability(businessId: number): Observable<AvailabilityItem[]> {
    return this.http.get<AvailabilityItem[]>(`${this.availabilityUrl}/${businessId}`);
  }

  getException(businessId: number, date: string): Observable<AvailabilityException | null> {
    const params = new HttpParams()
      .set('businessId', businessId.toString())
      .set('date', date);
    return this.http.get<AvailabilityException>(this.exceptionUrl, { params });
  }

  getRecentExceptions(businessId: number, limit = 5): Observable<AvailabilityException[]> {
    const params = new HttpParams()
      .set('businessId', businessId.toString())
      .set('limit', limit.toString());
    return this.http.get<AvailabilityException[]>(`${this.exceptionUrl}/recent`, { params });
  }

  upsertException(payload: { businessId: number; date: string; closed: boolean; startTime?: string | null; endTime?: string | null; }): Observable<AvailabilityException> {
    return this.http.post<AvailabilityException>(this.exceptionUrl, payload);
  }

  deleteException(businessId: number, date: string): Observable<void> {
    const params = new HttpParams()
      .set('businessId', businessId.toString())
      .set('date', date);
    return this.http.delete<void>(this.exceptionUrl, { params });
  }

  setAvailability(payload: AvailabilityRequest): Observable<void> {
    return this.http.post<void>(this.availabilityUrl, payload);
  }
}
