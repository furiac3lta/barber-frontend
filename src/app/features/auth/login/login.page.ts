import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthStateService } from '../../../core/auth/auth-state.service';
import { BookingStateService } from '../../booking/booking-state.service.ts';
import { finalize } from 'rxjs';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.page.html',
})
export class LoginPage {
  private auth = inject(AuthService);
  private authState = inject(AuthStateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private bookingState = inject(BookingStateService);

  email = '';
  phone = '';
  password = '';
  name = '';

  loading = false;
  errorMsg = '';
  emailError = '';
  phoneError = '';
  needsName = false;
  registerMode = false;

  submit() {
    const email = this.email.trim().toLowerCase();
    if (!this.isValidEmail(email)) {
      this.emailError = 'Ingresá un email válido.';
      return;
    }
    this.emailError = '';
    this.loading = true;
    this.errorMsg = '';

    if (this.registerMode || this.needsName) {
      const name = this.name.trim();
      if (!name) {
        this.loading = false;
        this.errorMsg = 'Ingresá tu nombre para completar el registro.';
        return;
      }
      const phone = this.phone.trim();
      if (!this.isValidPhone(phone)) {
        this.loading = false;
        this.phoneError = 'Usá formato internacional: +549XXXXXXXXXX (sin 0 ni 15).';
        return;
      }
      this.phoneError = '';
      this.register(email, phone, name);
      return;
    }

    this.auth.login({ email, password: this.password })
      .pipe(finalize(() => { this.loading = false; }))
      .subscribe({
        next: () => {
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          const role = this.authState.role;
          if (this.authState.userId) {
            this.bookingState.clientId = this.authState.userId;
          }
          if (role === 'ADMIN' || role === 'BARBER') {
            this.router.navigate(['/admin']);
            return;
          }
          if (role === 'SUPER_ADMIN') {
            this.router.navigate(['/super-admin']);
            return;
          }
          if (returnUrl) {
            this.router.navigate([returnUrl]);
            return;
          }
          this.router.navigate(['/booking/services']);
        },
        error: (err) => {
          const msg = err?.error?.message ?? 'Error login';
          const notFound =
            err?.status === 404 ||
            err?.error?.statusCode === 404 ||
            /usuario no encontrado/i.test(msg) ||
            /not found/i.test(msg);
          if (notFound) {
            this.needsName = true;
            this.registerMode = true;
            this.loading = false;
            this.errorMsg = 'Es tu primera vez. Ingresá tu nombre para registrarte.';
            return;
          }
          this.errorMsg = msg;
        }
      });
  }

  private register(email: string, phone: string, name: string) {
    if (!this.password.trim()) {
      this.loading = false;
      this.errorMsg = 'Ingresá una contraseña para registrarte.';
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    this.auth.register({ email, phone, password: this.password, name })
      .pipe(finalize(() => { this.loading = false; }))
      .subscribe({
        next: () => {
          this.bookingState.clientId = this.authState.userId ?? this.bookingState.clientId;
          this.needsName = false;
          this.registerMode = false;
          this.router.navigate(['/booking/services']);
        },
        error: (err) => {
          this.errorMsg = err?.error?.message ?? 'No se pudo registrar';
        }
      });
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private isValidPhone(phone: string): boolean {
    return /^\\+549\\d{10}$/.test(phone);
  }

  toggleRegister() {
    this.registerMode = !this.registerMode;
    this.needsName = this.registerMode;
    this.errorMsg = '';
    this.emailError = '';
    this.phoneError = '';
  }
}
