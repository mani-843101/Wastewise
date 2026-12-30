import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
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
    <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div class="ww-card w-full max-w-md p-8">
        <div class="flex items-center gap-3 mb-6">
          <div class="h-10 w-10 rounded-xl bg-green-600 flex items-center justify-center text-white">
            <mat-icon>recycling</mat-icon>
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-800 m-0">WasteWise</h1>
            <p class="text-xs text-slate-500 m-0">Smart Municipal Waste Management</p>
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 mb-1">
          <h2 class="text-lg font-semibold text-slate-800 m-0">
            {{ selectedPortal() ? selectedPortal() + ' Sign In' : 'Sign in to your account' }}
          </h2>
          <a routerLink="/auth/portal" class="text-xs font-medium text-green-700 hover:underline shrink-0">
            Switch Module
          </a>
        </div>
        <p class="text-sm text-slate-500 mb-4">Enter your credentials to access your dashboard.</p>

        <div class="grid grid-cols-3 gap-1.5 mb-5 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
          <a [routerLink]="['/auth/login']" [queryParams]="{ role: 'CITIZEN' }"
             class="py-1.5 rounded-md text-center transition-colors"
             [ngClass]="selectedPortal() === 'CITIZEN' ? 'bg-white text-green-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'">
            Citizen
          </a>
          <a [routerLink]="['/auth/login']" [queryParams]="{ role: 'ADMIN' }"
             class="py-1.5 rounded-md text-center transition-colors"
             [ngClass]="selectedPortal() === 'ADMIN' ? 'bg-white text-green-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'">
            Admin
          </a>
          <a [routerLink]="['/auth/login']" [queryParams]="{ role: 'WORKER' }"
             class="py-1.5 rounded-md text-center transition-colors"
             [ngClass]="selectedPortal() === 'WORKER' ? 'bg-white text-green-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'">
            Worker
          </a>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Email Address</mat-label>
            <input matInput type="email" formControlName="email" placeholder="you@example.com">
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <mat-error>Enter a valid email address</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Password</mat-label>
            <input matInput [type]="hidePassword() ? 'password' : 'text'" formControlName="password">
            <button mat-icon-button matSuffix type="button" (click)="hidePassword.set(!hidePassword())">
              <mat-icon>{{ hidePassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <mat-error>Password is required</mat-error>
            }
          </mat-form-field>

          <div class="flex justify-end -mt-2">
            <a routerLink="/auth/forgot-password" class="text-xs font-medium text-green-700 hover:underline">
              Forgot password?
            </a>
          </div>

          <button mat-flat-button class="ww-btn-primary !h-11 !rounded-lg font-semibold" [disabled]="loading()">
            @if (loading()) {
              <mat-spinner diameter="20" class="inline-block"></mat-spinner>
            } @else {
              Sign In
            }
          </button>
        </form>

        <div class="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
          New citizen?
          <a routerLink="/auth/register" class="font-semibold text-green-700 hover:underline">Create an account</a>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent implements OnInit {
  hidePassword = signal(true);
  loading = signal(false);
  selectedPortal = signal<'CITIZEN' | 'ADMIN' | 'WORKER' | null>(null);
  form;

  constructor(private fb: FormBuilder, private auth: AuthService, private route: ActivatedRoute) {
    this.form = this.fb.nonNullable.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const role = params.get('role')?.toUpperCase();
      if (role === 'CITIZEN' || role === 'ADMIN' || role === 'WORKER') {
        this.selectedPortal.set(role);
      } else {
        this.selectedPortal.set(null);
      }
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.auth.redirectByRole(res.user.role);
      },
      error: () => this.loading.set(false)
    });
  }
}
