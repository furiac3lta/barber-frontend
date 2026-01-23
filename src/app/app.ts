import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs';
import { AuthStateService } from './core/auth/auth-state.service';
import { BusinessService } from './core/services/business';

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [CommonModule, RouterModule, RouterOutlet],
  template: `
    <div class="min-h-dvh app-bg">
      <div class="mx-auto max-w-md min-h-dvh flex flex-col">
        <header class="sticky top-0 z-10 app-header shadow-sm">
          <div class="px-4 py-3 flex items-center justify-between">
            <div>
              <div class="font-semibold tracking-wide">
                TURNIX
                <!-- <span *ngIf="auth.isLoggedIn" class="text-[11px] text-neutral-500">· {{ roleLabel }}</span> -->
              </div>
              <div class="text-[11px] text-white/70">Turnos simples, sin vueltas</div>
            </div>
            <div *ngIf="auth.isLoggedIn" class="text-right">
              <div class="text-xs text-white/70">Sesión activa</div>
              <div *ngIf="auth.name" class="text-[12px] text-white font-medium">{{ auth.name }}</div>
              <div *ngIf="businessName" class="text-[11px] text-white/70">{{ businessName }}</div>
            </div>
          </div>
        </header>

        <main class="flex-1 px-4 py-4">
          <router-outlet></router-outlet>
        </main>

        <footer class="border-t bg-white/90 backdrop-blur sticky bottom-0 z-10">
          <div class="px-4 py-3 grid grid-cols-2 gap-2 text-sm">
            <a class="footer-item py-2 rounded-lg text-center border app-outline"
               routerLink="/login"
               routerLinkActive="is-active"
               [routerLinkActiveOptions]="{ exact: true }">Inicio</a>
            <a class="footer-item py-2 rounded-lg text-center app-primary"
               routerLink="/booking/services"
               routerLinkActive="is-active"
               [routerLinkActiveOptions]="{ exact: true }">Reservar turno</a>
            <a class="footer-item py-2 rounded-lg text-center border app-outline"
               routerLink="/my-appointments"
               routerLinkActive="is-active"
               [routerLinkActiveOptions]="{ exact: true }"
               *ngIf="auth.isLoggedIn && auth.role === 'CLIENT'">Mis turnos</a>
            <a class="footer-item py-2 rounded-lg text-center border app-outline"
               [routerLink]="panelLink"
               routerLinkActive="is-active"
               [routerLinkActiveOptions]="{ exact: true }"
               *ngIf="auth.isLoggedIn && (auth.role === 'ADMIN' || auth.role === 'BARBER' || auth.role === 'SUPER_ADMIN')"
               (click)="goPanel()">Panel</a>
            <a class="footer-item py-2 rounded-lg text-center border app-outline"
               routerLink="/admin/calendar"
               routerLinkActive="is-active"
               [routerLinkActiveOptions]="{ exact: true }"
               *ngIf="auth.isLoggedIn && (auth.role === 'ADMIN' || auth.role === 'BARBER' || auth.role === 'SUPER_ADMIN')"
               (click)="goAgenda()">Agenda</a>
            <button class="footer-item py-2 rounded-lg text-center border app-outline"
               *ngIf="auth.isLoggedIn"
               (click)="auth.logout()">Cerrar sesión</button>
            <a class="footer-item py-2 rounded-lg text-center app-primary"
               *ngIf="!auth.isLoggedIn"
               routerLink="/login"
               routerLinkActive="is-active"
               [routerLinkActiveOptions]="{ exact: true }">Ingresar</a>
          </div>

          <div class="px-4 py-3" *ngIf="!auth.isLoggedIn"></div>
        </footer>
      </div>
    </div>
  `,
  styles: [`
    .footer-item {
      transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
    }
    .footer-item:hover {
      background-color: var(--app-sinbad);
      color: var(--app-eden);
      border-color: transparent;
    }
    .footer-item.is-active {
      background-color: var(--app-accent);
      color: #ffffff;
      border-color: transparent;
    }
    .footer-item.app-primary {
      background-color: var(--app-accent);
      color: #ffffff;
    }
    .footer-item.app-primary:hover {
      background-color: var(--app-accent-2);
      color: #ffffff;
    }
    .footer-item.app-primary.is-active {
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2);
    }
  `],
})
export class App {
  auth = inject(AuthStateService);
  private businessService = inject(BusinessService);
  private router = inject(Router);
  businessName: string | null = null;
  private businessIdLoaded: number | null = null;
  roleLabel = '';

  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.loadRoleLabel();
        this.loadBusinessName();
      });
  }

  goPanel() {
    if (this.auth.role === 'SUPER_ADMIN') {
      this.router.navigate(['/super-admin']);
      return;
    }
    this.router.navigate(['/admin']);
  }

  goAgenda() {
    this.router.navigate(['/admin/calendar']);
  }

  get panelLink() {
    return this.auth.role === 'SUPER_ADMIN' ? ['/super-admin'] : ['/admin'];
  }

  private loadBusinessName() {
    const businessId = this.auth.businessId;
    if (!this.auth.isLoggedIn || !businessId) {
      this.businessName = null;
      this.businessIdLoaded = null;
      return;
    }
    if (this.businessIdLoaded === businessId) return;
    this.businessIdLoaded = businessId;

    this.businessService.getById(businessId).subscribe({
      next: (res) => {
        this.businessName = res.name;
      },
      error: () => {
        this.businessName = `Negocio #${businessId}`;
      }
    });
  }

  private loadRoleLabel() {
    if (!this.auth.isLoggedIn || !this.auth.role) {
      this.roleLabel = '';
      return;
    }
    switch (this.auth.role) {
      case 'SUPER_ADMIN':
        this.roleLabel = 'Super Admin';
        break;
      case 'ADMIN':
        this.roleLabel = 'Admin';
        break;
      case 'BARBER':
        this.roleLabel = 'Profesional';
        break;
      case 'CLIENT':
        this.roleLabel = 'Cliente';
        break;
      default:
        this.roleLabel = this.auth.role;
    }
  }
}
