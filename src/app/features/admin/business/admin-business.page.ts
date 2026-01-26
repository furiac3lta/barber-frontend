import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BusinessService, BusinessDTO, CreateBusinessRequest } from '../../../core/services/business';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-business.page.html',
})
export class AdminBusinessPage implements OnInit {
  private businessService = inject(BusinessService);
  private router = inject(Router);

  businesses: BusinessDTO[] = [];
  loading = false;
  errorMsg = '';

  name = '';
  description = '';
  address = '';
  phone = '';
  creating = false;
  createError = '';

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.errorMsg = '';

    this.businessService.list().subscribe({
      next: (res) => {
        this.businesses = res ?? [];
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = err?.error?.message ?? 'Error cargando negocios';
        this.loading = false;
      }
    });
  }

  create() {
    if (!this.name.trim() || !this.phone.trim()) {
      this.createError = 'Nombre y teléfono son obligatorios';
      return;
    }

    const payload: CreateBusinessRequest = {
      name: this.name.trim(),
      description: this.description.trim() || null,
      phone: this.phone.trim(),
      address: this.address.trim() || null
    };

    this.creating = true;
    this.createError = '';

    this.businessService.create(payload).subscribe({
      next: () => {
        this.name = '';
        this.description = '';
        this.address = '';
        this.phone = '';
        this.creating = false;
        this.load();
      },
      error: (err) => {
        this.createError = err?.error?.message ?? 'Error creando negocio';
        this.creating = false;
      }
    });
  }

  manageServices(business: BusinessDTO) {
    this.router.navigate(['/admin'], { queryParams: { businessId: business.id } });
  }
}
