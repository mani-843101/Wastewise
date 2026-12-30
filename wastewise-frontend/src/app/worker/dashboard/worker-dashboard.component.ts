import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WorkerService } from '../services/worker.service';
import { WorkerDashboard } from '../../shared/models/analytics.model';
import { KpiCardComponent } from '../../shared/components/kpi-card/kpi-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-worker-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, KpiCardComponent, StatusBadgeComponent],
  template: `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 m-0">Worker Dashboard</h1>
        <p class="text-sm text-slate-500 mt-1">Manage your assigned waste collection routes.</p>
      </div>
      @if (dashboard(); as d) {
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold text-slate-500">Availability:</span>
          @for (state of ['AVAILABLE', 'BUSY', 'OFF_DUTY']; track state) {
            <button mat-stroked-button class="!text-xs"
                    [class.!bg-green-600]="d.availability === state"
                    [class.!text-white]="d.availability === state"
                    (click)="setAvailability(state)">
              {{ state.replace('_', ' ') }}
            </button>
          }
        </div>
      }
    </div>

    @if (dashboard(); as d) {
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <app-kpi-card label="Assigned" [value]="d.assignedTasks" icon="assignment" />
        <app-kpi-card label="Pending" [value]="d.pendingTasks" icon="schedule" iconBgClass="bg-amber-100" iconColorClass="text-amber-700" />
        <app-kpi-card label="In Progress" [value]="d.inProgressTasks" icon="local_shipping" iconBgClass="bg-blue-100" iconColorClass="text-blue-700" />
        <app-kpi-card label="Completed" [value]="d.completedTasks" icon="check_circle" iconBgClass="bg-green-100" iconColorClass="text-green-700" />
      </div>

      <div class="ww-card p-6">
        <h2 class="text-base font-semibold text-slate-800 mb-4">Active Collection Tasks</h2>
        @if (d.activeTasks.length === 0) {
          <p class="text-sm text-slate-500 py-6 text-center">No active tasks right now.</p>
        } @else {
          <div class="divide-y divide-slate-100">
            @for (t of d.activeTasks; track t.id) {
              <a [routerLink]="['/worker/tasks', t.id]"
                 class="py-3.5 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg">
                <div>
                  <span class="font-mono text-xs font-semibold text-green-700">{{ t.ticketNumber }}</span>
                  <div class="text-sm font-semibold text-slate-800">{{ t.complaintTitle }}</div>
                </div>
                <app-status-badge [status]="t.status" />
              </a>
            }
          </div>
        }
      </div>
    }
  `
})
export class WorkerDashboardComponent implements OnInit {
  dashboard = signal<WorkerDashboard | null>(null);

  constructor(private workerService: WorkerService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.load();
  }

  load() {
    this.workerService.getDashboard().subscribe((res) => this.dashboard.set(res));
  }

  setAvailability(state: string) {
    const val = state as 'AVAILABLE' | 'BUSY' | 'OFF_DUTY';
    this.workerService.updateAvailability(val).subscribe(() => {
      this.snackBar.open(`Status set to ${val}`, 'Close', { duration: 2500 });
      this.load();
    });
  }
}
