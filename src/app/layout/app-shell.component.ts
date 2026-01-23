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
      <header class="bg-black text-white p-4 text-center">
        <div class="font-semibold">
          TURNIX<span *ngIf="authState.isLoggedIn && roleLabel"> · {{ roleLabel }}</span>
        </div>
        <div *ngIf="authState.isLoggedIn && authState.name" class="text-xs text-neutral-200">
          {{ authState.name }}
        </div>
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
  authState = inject(AuthStateService);
  roleLabel = '';

  constructor() {
    // ✅ cliente demo (hasta login cliente)
    this.bookingState.clientId = this.authState.userId ?? 2;
    this.roleLabel = this.resolveRoleLabel(this.authState.role);
  }

  private resolveRoleLabel(role: string | null): string {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'SUPER ADMIN';
      case 'ADMIN':
        return 'ADMIN';
      case 'BARBER':
        return 'PROFESIONAL';
      case 'CLIENT':
        return 'CLIENTE';
      default:
        return '';
    }
  }
}
