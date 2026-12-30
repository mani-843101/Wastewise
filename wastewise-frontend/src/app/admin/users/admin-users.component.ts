import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../services/admin.service';
import { UserSummary, WorkerProfile } from '../../shared/models/user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800 m-0">Users &amp; Worker Management</h1>
      <p class="text-sm text-slate-500 mt-1">Register waste collection workers and manage citizen/worker account status.</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      <!-- Register Worker Form -->
      <div class="ww-card p-5">
        <h2 class="text-base font-semibold text-slate-800 mb-4">Register New Worker</h2>
        <form [formGroup]="workerForm" (ngSubmit)="registerWorker()" class="flex flex-col gap-3">
          <mat-form-field appearance="outline"><mat-label>Full Name</mat-label><input matInput formControlName="fullName"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput type="email" formControlName="email"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Password</mat-label><input matInput type="password" formControlName="password"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Phone</mat-label><input matInput formControlName="phone"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Employee Code</mat-label><input matInput formControlName="employeeCode" placeholder="WRK-101"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Service Area</mat-label><input matInput formControlName="serviceArea" placeholder="Indiranagar"></mat-form-field>
          <button mat-flat-button class="ww-btn-primary !h-10 !rounded-lg">Register Worker</button>
        </form>
      </div>

      <!-- Workers & Citizens Lists -->
      <div class="lg:col-span-2 flex flex-col gap-6">
        <div class="ww-card p-5">
          <h2 class="text-base font-semibold text-slate-800 mb-3">Registered Workers ({{ workers().length }})</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-slate-500">
                  <th class="py-2">Code</th><th>Name</th><th>Area</th><th>Availability</th><th>Active / Done</th><th>Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (w of workers(); track w.workerProfileId) {
                  <tr>
                    <td class="py-2.5 font-mono font-semibold">{{ w.employeeCode }}</td>
                    <td>{{ w.fullName }}<div class="text-slate-400">{{ w.email }}</div></td>
                    <td>{{ w.serviceArea }}</td>
                    <td><span class="px-2 py-0.5 rounded-full bg-slate-100 font-semibold">{{ w.availability }}</span></td>
                    <td>{{ w.activeTaskCount }} / {{ w.completedTaskCount }}</td>
                    <td>
                      <button mat-button class="!text-xs" (click)="toggleStatus(w.userId, !w.active)">
                        {{ w.active ? 'Deactivate' : 'Activate' }}
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="ww-card p-5">
          <h2 class="text-base font-semibold text-slate-800 mb-3">Registered Citizens ({{ citizens().length }})</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-slate-500">
                  <th class="py-2">Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (u of citizens(); track u.id) {
                  <tr>
                    <td class="py-2.5 font-semibold">{{ u.fullName }}</td>
                    <td>{{ u.email }}</td>
                    <td>{{ u.phone || '-' }}</td>
                    <td>
                      <span class="px-2 py-0.5 rounded-full font-semibold" [ngClass]="u.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'">
                        {{ u.active ? 'Active' : 'Inactive' }}
                      </span>
                    </td>
                    <td>
                      <button mat-button class="!text-xs" (click)="toggleStatus(u.id, !u.active)">
                        {{ u.active ? 'Deactivate' : 'Activate' }}
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminUsersComponent implements OnInit {
  workers = signal<WorkerProfile[]>([]);
  citizens = signal<UserSummary[]>([]);
  workerForm;

  constructor(private fb: FormBuilder, private adminService: AdminService, private snackBar: MatSnackBar) {
    this.workerForm = this.fb.nonNullable.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      phone: [''],
      employeeCode: ['', Validators.required],
      serviceArea: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll() {
    this.adminService.getWorkers().subscribe((res) => this.workers.set(res));
    this.adminService.getCitizens().subscribe((page) => this.citizens.set(page.content));
  }

  registerWorker() {
    if (this.workerForm.invalid) {
      this.workerForm.markAllAsTouched();
      return;
    }
    this.adminService.registerWorker(this.workerForm.getRawValue()).subscribe(() => {
      this.snackBar.open('Worker registered successfully!', 'Close', { duration: 3000 });
      this.workerForm.reset();
      this.loadAll();
    });
  }

  toggleStatus(userId: number, active: boolean) {
    this.adminService.toggleUserStatus(userId, active).subscribe(() => {
      this.snackBar.open('Account status updated', 'Close', { duration: 2500 });
      this.loadAll();
    });
  }
}
