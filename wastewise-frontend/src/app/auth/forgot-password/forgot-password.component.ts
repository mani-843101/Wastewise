import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div class="ww-card w-full max-w-md p-8">
        <h2 class="text-lg font-bold text-slate-800 mb-1">Forgot Password</h2>
        <p class="text-sm text-slate-500 mb-6">Enter your registered email to receive a password reset token.</p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
          <mat-form-field appearance="outline">
            <mat-label>Email Address</mat-label>
            <input matInput type="email" formControlName="email">
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <mat-error>Valid email is required</mat-error>
            }
          </mat-form-field>

          <button mat-flat-button class="ww-btn-primary !h-11 !rounded-lg font-semibold" [disabled]="loading()">
            Send Reset Instructions
          </button>
        </form>

        <div class="mt-5 flex justify-between text-xs text-slate-600">
          <a routerLink="/auth/login" class="text-green-700 hover:underline">Back to Login</a>
          <a routerLink="/auth/reset-password" class="text-green-700 hover:underline">Have a reset token?</a>
        </div>
      </div>
    </div>
  `
})
export class ForgotPasswordComponent {
  loading = signal(false);
  form;

  constructor(private fb: FormBuilder, private auth: AuthService, private snackBar: MatSnackBar) {
    this.form = this.fb.nonNullable.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.forgotPassword(this.form.getRawValue().email).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.snackBar.open(res.message, 'Close', { duration: 5000 });
      },
      error: () => this.loading.set(false)
    });
  }
}
