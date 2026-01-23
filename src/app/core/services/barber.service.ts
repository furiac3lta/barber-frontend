import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';
import { Observable } from 'rxjs';

export interface BarberDTO {
  id: number;
  name: string;
  active?: boolean;
  serviceIds?: number[];
}

export interface CreateBarberRequest {
  businessId: number;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class BarberService {

  private api: string;

  constructor(
    private http: HttpClient,
    @Inject(APP_CONFIG) config: AppConfig
  ) {
    this.api = `${config.apiUrl}/barbers`;
  }

  getByBusiness(
    businessId: number,
    serviceId?: number,
    includeInactive?: boolean
  ): Observable<BarberDTO[]> {
    let params = new HttpParams().set('businessId', businessId);
    if (serviceId != null) params = params.set('serviceId', serviceId);
    if (includeInactive) params = params.set('includeInactive', 'true');
    return this.http.get<BarberDTO[]>(this.api, { params });
  }

  create(payload: CreateBarberRequest): Observable<BarberDTO> {
    const params = new HttpParams()
      .set('businessId', payload.businessId)
      .set('name', payload.name);
    return this.http.post<BarberDTO>(this.api, null, { params });
  }

  deactivate(barberId: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${barberId}`);
  }

  activate(barberId: number): Observable<BarberDTO> {
    return this.http.put<BarberDTO>(`${this.api}/${barberId}/activate`, {});
  }

  update(barberId: number, name: string): Observable<BarberDTO> {
    return this.http.put<BarberDTO>(`${this.api}/${barberId}`, { name });
  }

  setServices(barberId: number, serviceIds: number[]): Observable<BarberDTO> {
    return this.http.put<BarberDTO>(`${this.api}/${barberId}/services`, { serviceIds });
  }
}
