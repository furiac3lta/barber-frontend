import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../../core/config/app.config';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookingApiService {

  private readonly api: string;

  constructor(
    private http: HttpClient,
    @Inject(APP_CONFIG) config: AppConfig
  ) {
    this.api = config.apiUrl;
  }

  getServices(businessId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.api}/services`,
      { params: { businessId } }
    );
  }

  getBarbers(businessId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.api}/barbers`,
      { params: { businessId } }
    );
  }

  getSlots(
    businessId: number,
    barberId: number,
    serviceId: number,
    date: string
  ): Observable<string[]> {
    return this.http.get<string[]>(
      `${this.api}/appointments/slots`,
      {
        params: {
          businessId,
          barberId,
          serviceId,
          date
        }
      }
    );
  }
}
