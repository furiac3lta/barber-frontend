import { Component, inject } from '@angular/core';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthStateService } from './core/auth/auth-state.service';

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [CommonModule, RouterModule, RouterOutlet],
  template: `
    <div class="min-h-dvh bg-neutral-50">
      <div class="mx-auto max-w-md min-h-dvh flex flex-col">
        <header class="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
          <div class="px-4 py-3 flex items-center justify-between">
            <div class="font-semibold">BARBER</div>
            <span *ngIf="auth.isLoggedIn" class="text-xs text-neutral-500">Sesión activa</span>
          </div>
        </header>

        <main class="flex-1 px-4 py-4">
          <router-outlet></router-outlet>
        </main>

        <footer class="border-t bg-white">
          <div class="px-4 py-3 grid grid-cols-2 gap-2 text-sm">
            <a class="py-2 rounded-lg text-center bg-neutral-900 text-white"
               routerLink="/booking/services">Reservar</a>
            <a class="py-2 rounded-lg text-center border"
               routerLink="/my-appointments"
               *ngIf="auth.isLoggedIn && auth.role === 'CLIENT'">Mis turnos</a>
            <button class="py-2 rounded-lg text-center border"
               *ngIf="auth.isLoggedIn && auth.role === 'ADMIN'"
               (click)="goCalendar()">Calendario</button>
            <button class="py-2 rounded-lg text-center border"
               *ngIf="auth.isLoggedIn"
               (click)="auth.logout()">Cerrar sesión</button>
            <a class="py-2 rounded-lg text-center border"
               *ngIf="!auth.isLoggedIn"
               routerLink="/login">Ingresar</a>
          </div>

          <div class="px-4 py-3" *ngIf="!auth.isLoggedIn"></div>
        </footer>
      </div>
    </div>
  `,
})
export class App {
  auth = inject(AuthStateService);
  private router = inject(Router);

  goCalendar() {
    this.router.navigate(['/admin/calendar']);
  }
}
