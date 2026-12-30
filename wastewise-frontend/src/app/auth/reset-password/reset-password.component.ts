import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div class="ww-card w-full max-w-md p-8">
        <h2 class="text-lg font-bold text-slate-800 mb-1">Reset Password</h2>
        <p class="text-sm text-slate-500 mb-6">Paste your reset token and choose a new password.</p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
          <mat-form-field appearance="outline">
            <mat-label>Reset Token</mat-label>
            <input matInput formControlName="token">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>New Password</mat-label>
            <input matInput type="password" formControlName="newPassword">
          </mat-form-field>

          <button mat-flat-button class="ww-btn-primary !h-11 !rounded-lg font-semibold" [disabled]="loading()">
            Reset Password
          </button>
        </form>

        <div class="mt-5 text-center text-xs">
          <a routerLink="/auth/login" class="text-green-700 hover:underline">Back to Login</a>
        </div>
      </div>
    </div>
  `
})
export class ResetPasswordComponent {
  loading = signal(false);
  form;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
    this.form = this.fb.nonNullable.group({
      token: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    const { token, newPassword } = this.form.getRawValue();
    this.auth.resetPassword(token, newPassword).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.snackBar.open(res.message, 'Close', { duration: 4000 });
        this.router.navigate(['/auth/login']);
      },
      error: () => this.loading.set(false)
    });
  }
}
