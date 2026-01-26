import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BusinessService, BusinessDTO } from '../../core/services/business';
import { BookingStateService } from '../booking/booking-state.service.ts';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './business-list.page.html',
})
export class BusinessListPage implements OnInit {
  private businessService = inject(BusinessService);
  private bookingState = inject(BookingStateService);
  private router = inject(Router);

  businesses: BusinessDTO[] = [];
  loading = false;
  errorMsg = '';
  searchTerm = '';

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

  select(business: BusinessDTO) {
    this.bookingState.reset();
    this.bookingState.businessId = business.id;
    this.router.navigate(['/booking/services']);
  }

  get filteredBusinesses(): BusinessDTO[] {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) return this.businesses;
    return this.businesses.filter(b =>
      (b.name ?? '').toLowerCase().includes(q)
    );
  }

  clearSearch() {
    this.searchTerm = '';
  }
}
