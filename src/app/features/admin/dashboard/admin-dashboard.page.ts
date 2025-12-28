import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdminDashboardService, AdminDashboardResponse } from '../../../core/services/admin-dashboard.service';

@Component({
  standalone: true,
  selector: 'app-admin-dashboard-page',
  imports: [CommonModule],
  templateUrl: './admin-dashboard.page.html',
})
export class AdminDashboardPage {
  private api = inject(AdminDashboardService);

  businessId = 1;

  loading = false;
  errorMsg = '';
  data?: AdminDashboardResponse;

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.errorMsg = '';

    this.api.getDashboard(this.businessId).subscribe({
      next: (d) => {
        this.data = d;
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = err?.error?.message ?? 'Error cargando dashboard';
        this.loading = false;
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
}
