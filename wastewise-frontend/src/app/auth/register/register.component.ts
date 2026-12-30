import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
      <div class="ww-card w-full max-w-lg p-8">
        <div class="flex items-center gap-3 mb-6">
          <div class="h-10 w-10 rounded-xl bg-green-600 flex items-center justify-center text-white">
            <mat-icon>recycling</mat-icon>
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-800 m-0">Citizen Registration</h1>
            <p class="text-xs text-slate-500 m-0">Join WasteWise to report &amp; track municipal waste</p>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <mat-form-field appearance="outline" class="md:col-span-2">
            <mat-label>Full Name</mat-label>
            <input matInput formControlName="fullName" placeholder="Aarav Sharma">
            @if (form.controls.fullName.touched && form.controls.fullName.invalid) {
              <mat-error>Full name is required (min 2 chars)</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Email Address</mat-label>
            <input matInput type="email" formControlName="email">
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <mat-error>Valid email is required</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Phone Number</mat-label>
            <input matInput formControlName="phone" placeholder="9876543210">
          </mat-form-field>

          <mat-form-field appearance="outline" class="md:col-span-2">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password">
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <mat-error>Password must be at least 6 characters</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Ward / Area</mat-label>
            <input matInput formControlName="wardArea" placeholder="Ward 4 - Indiranagar">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Street Address</mat-label>
            <input matInput formControlName="address" placeholder="12 Green Park">
          </mat-form-field>

          <button mat-flat-button class="ww-btn-primary md:col-span-2 !h-11 !rounded-lg font-semibold" [disabled]="loading()">
            @if (loading()) {
              <mat-spinner diameter="20" class="inline-block"></mat-spinner>
            } @else {
              Create Citizen Account
            }
          </button>
        </form>

        <div class="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
          Already registered?
          <a routerLink="/auth/login" class="font-semibold text-green-700 hover:underline">Sign in</a>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  loading = signal(false);
  form;

  constructor(private fb: FormBuilder, private auth: AuthService, private snackBar: MatSnackBar) {
    this.form = this.fb.nonNullable.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(6)]],
      wardArea: [''],
      address: ['']
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.registerCitizen(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.snackBar.open('Welcome to WasteWise!', 'Close', { duration: 3000 });
        this.auth.redirectByRole(res.user.role);
      },
      error: () => this.loading.set(false)
    });
  }
}
