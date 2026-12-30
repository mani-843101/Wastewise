import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CitizenService } from '../services/citizen.service';
import { CitizenDashboard } from '../../shared/models/analytics.model';
import { KpiCardComponent } from '../../shared/components/kpi-card/kpi-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-citizen-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, KpiCardComponent, StatusBadgeComponent],
  template: `
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 m-0">Citizen Dashboard</h1>
        <p class="text-sm text-slate-500 mt-1">Track your waste reports and municipal collection progress.</p>
      </div>
      <a mat-flat-button routerLink="/citizen/report" class="ww-btn-primary !rounded-lg">
        <mat-icon>add_circle</mat-icon>
        Report Waste
      </a>
    </div>

    @if (dashboard(); as d) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <app-kpi-card label="Total Submitted" [value]="d.totalComplaints" icon="assignment" />
        <app-kpi-card label="Pending" [value]="d.pendingComplaints" icon="hourglass_top" iconBgClass="bg-amber-100" iconColorClass="text-amber-700" />
        <app-kpi-card label="In Progress" [value]="d.inProgressComplaints" icon="local_shipping" iconBgClass="bg-blue-100" iconColorClass="text-blue-700" />
        <app-kpi-card label="Resolved" [value]="d.resolvedComplaints" icon="check_circle" iconBgClass="bg-green-100" iconColorClass="text-green-700" />
      </div>

      <div class="ww-card p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-semibold text-slate-800 m-0">Recent Complaint Activity</h2>
          <a routerLink="/citizen/complaints" class="text-xs font-semibold text-green-700 hover:underline">View all</a>
        </div>

        @if (d.recentComplaints.length === 0) {
          <div class="py-10 text-center text-sm text-slate-500">
            You haven't submitted any complaints yet. Click <strong>Report Waste</strong> to get started.
          </div>
        } @else {
          <div class="divide-y divide-slate-100">
            @for (c of d.recentComplaints; track c.id) {
              <a [routerLink]="['/citizen/complaints', c.id]"
                 class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 px-2 rounded-lg transition-colors">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-xs font-semibold text-slate-500">{{ c.ticketNumber }}</span>
                    <span class="text-sm font-semibold text-slate-800">{{ c.title }}</span>
                  </div>
                  <div class="text-xs text-slate-500 mt-0.5">{{ c.categoryName }} &bull; {{ c.location.areaName }}</div>
                </div>
                <div class="flex items-center gap-3">
                  <app-status-badge [status]="c.status" />
                  <span class="text-xs text-slate-400">{{ c.createdAt | date:'mediumDate' }}</span>
                </div>
              </a>
            }
          </div>
        }
      </div>
    }
  `
})
export class CitizenDashboardComponent implements OnInit {
  dashboard = signal<CitizenDashboard | null>(null);

  constructor(private citizenService: CitizenService) {}

  ngOnInit(): void {
    this.citizenService.getDashboard().subscribe((res) => this.dashboard.set(res));
  }
}
