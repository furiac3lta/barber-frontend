import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-login.page.html',
})
export class AdminLoginPage {

  private auth = inject(AuthService);
  private router = inject(Router);

  phone = '';
  password = '';

  loading = false;
  errorMsg = '';

  submit() {
    this.loading = true;
    this.errorMsg = '';

    this.auth.login({ phone: this.phone.trim(), password: this.password }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message ?? 'Error login';
      }
    });
  }
}
