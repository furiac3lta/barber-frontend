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
            <div class="flex items-center gap-3">
              <button class="theme-toggle border rounded-lg px-2 py-1"
                      type="button"
                      (click)="toggleTheme()"
                      [attr.aria-label]="theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'">
                <span *ngIf="theme === 'dark'">☾</span>
                <span *ngIf="theme === 'light'">☀</span>
              </button>

              <div *ngIf="auth.isLoggedIn" class="text-right">
                <div class="text-xs text-white/70">Sesión activa</div>
                <div *ngIf="auth.name" class="text-[12px] text-white font-medium">{{ auth.name }}</div>
                <div *ngIf="businessName" class="text-[11px] text-white/70">{{ businessName }}</div>
                <div *ngIf="roleLabel" class="mt-1 inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold text-[#0b1220] bg-[#38bdf8]">
                  {{ roleLabel }}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main class="flex-1 px-4 py-4 footer-safe">
          <router-outlet></router-outlet>
        </main>

        <footer class="app-footer border-t bg-white/90 backdrop-blur z-10">
          <div class="footer-inner mx-auto max-w-md">
            <div class="footer-grid px-3 py-2 text-sm">
            <a class="footer-item py-2 rounded-lg text-center border app-outline"
               routerLink="/login"
               routerLinkActive="is-active"
               [routerLinkActiveOptions]="{ exact: true }">Inicio</a>
            <a class="footer-item py-2 rounded-lg text-center app-primary"
               routerLink="/business"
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
          </div>
        </footer>
      </div>
    </div>
  `,
  styles: [`
    .footer-item {
      transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
    }
    .footer-item:hover {
      background-color: var(--turnix-surface-hover);
      color: var(--turnix-text);
      border-color: transparent;
    }
    .footer-item.is-active {
      background-color: var(--turnix-accent);
      color: #0b1220;
      border-color: transparent;
    }
    .footer-item.app-primary {
      background-color: var(--turnix-accent);
      color: #0b1220;
    }
    .footer-item.app-primary:hover {
      background-color: var(--turnix-accent);
      color: #0b1220;
    }
    .footer-item.app-primary.is-active {
      box-shadow: inset 0 0 0 1px rgba(11, 18, 32, 0.3);
    }
    .app-footer {
      position: sticky;
      bottom: 0;
      padding-bottom: calc(0.5rem + env(safe-area-inset-bottom));
    }
    .footer-inner {
      width: 100%;
    }
    .footer-safe {
      padding-bottom: calc(1rem + env(safe-area-inset-bottom));
    }
    .footer-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .footer-grid > .footer-item {
      flex: 1 1 150px;
      min-width: 120px;
    }
    .theme-toggle {
      background: transparent;
      color: var(--turnix-text-muted);
      border-color: var(--turnix-border);
      font-size: 0.95rem;
      min-width: 2.25rem;
      min-height: 2.25rem;
    }
    .theme-toggle:hover {
      background: var(--turnix-surface-hover);
      color: var(--turnix-text);
    }
    @media (min-width: 1024px) {
      .app-bg {
        padding-left: 240px;
      }
      .app-footer {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        width: 220px;
        border-top: 0;
        border-right: 1px solid var(--turnix-border);
      }
      .footer-inner {
        height: 100%;
      }
      .footer-grid {
        flex-direction: column;
        padding-top: 4.5rem;
      }
      .footer-grid > .footer-item {
        flex: none;
        min-width: 0;
        width: 100%;
      }
      .theme-toggle {
        border-radius: 10px;
      }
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
  theme: 'dark' | 'light' = 'dark';

  constructor() {
    this.initTheme();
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

  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    this.applyTheme();
  }

  private initTheme() {
    const stored = localStorage.getItem('turnix-theme');
    if (stored === 'light' || stored === 'dark') {
      this.theme = stored;
    } else {
      this.theme = 'dark';
    }
    this.applyTheme();
  }

  private applyTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    localStorage.setItem('turnix-theme', this.theme);
  }
}
