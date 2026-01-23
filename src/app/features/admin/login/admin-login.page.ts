import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthStateService } from '../../../core/auth/auth-state.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-login.page.html',
})
export class AdminLoginPage {

  private auth = inject(AuthService);
  private router = inject(Router);
  private authState = inject(AuthStateService);

  email = '';
  password = '';

  loading = false;
  errorMsg = '';

  submit() {
    this.loading = true;
    this.errorMsg = '';

    this.auth.login({ email: this.email.trim().toLowerCase(), password: this.password }).subscribe({
      next: () => {
        this.loading = false;
        if (this.authState.role === 'SUPER_ADMIN') {
          this.router.navigate(['/super-admin']);
          return;
        }
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message ?? 'Error login';
      }
    });
  }
}
