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

  phone = '';
  password = '';

  loading = false;
  errorMsg = '';
  phoneError = '';

  submit() {
    const phone = this.phone.trim();
    if (!this.isValidPhone(phone)) {
      this.phoneError = 'Usá formato internacional: +549XXXXXXXXXX (sin 0 ni 15).';
      return;
    }
    this.phoneError = '';
    this.loading = true;
    this.errorMsg = '';

    this.auth.login({ phone, password: this.password })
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
          if (returnUrl) {
            this.router.navigate([returnUrl]);
            return;
          }
          this.router.navigate(['/booking/services']);
        },
        error: (err) => {
          const msg = err?.error?.message ?? 'Error login';
          if (msg.toLowerCase().includes('usuario no encontrado')) {
            this.register(phone);
            return;
          }
          this.errorMsg = msg;
        }
      });
  }

  private register(phone: string) {
    this.loading = true;
    this.errorMsg = '';
    this.auth.register({ phone, password: this.password })
      .pipe(finalize(() => { this.loading = false; }))
      .subscribe({
        next: () => {
          this.bookingState.clientId = this.authState.userId ?? this.bookingState.clientId;
          this.router.navigate(['/booking/services']);
        },
        error: (err) => {
          this.errorMsg = err?.error?.message ?? 'No se pudo registrar';
        }
      });
  }

  private isValidPhone(phone: string): boolean {
    return /^\+549\d{10}$/.test(phone);
  }
}
