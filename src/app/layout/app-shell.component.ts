// src/app/layout/app-shell.component.ts
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BookingStateService } from '../features/booking/booking-state.service.ts';
import { AuthStateService } from '../core/auth/auth-state.service';

@Component({
  standalone: true,
  selector: 'app-shell',
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="min-h-screen bg-gray-100 flex flex-col">

      <!-- Header -->
      <header class="bg-black text-white p-4 text-center font-semibold">
        Barber App
      </header>

      <!-- Content -->
      <main class="flex-1 p-4">
        <router-outlet></router-outlet>
      </main>

    </div>
  `
})
export class AppShellComponent {

  private bookingState = inject(BookingStateService);
  private authState = inject(AuthStateService);

  constructor() {
    // ✅ barbería activa (por ahora fija)
    this.bookingState.businessId = 1;

    // ✅ cliente demo (hasta login cliente)
    this.bookingState.clientId = this.authState.userId ?? 2;
  }
}
