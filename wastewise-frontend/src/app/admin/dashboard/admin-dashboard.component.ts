import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { AdminService } from '../services/admin.service';
import { AdminDashboard, ChartPoint } from '../../shared/models/analytics.model';
import { Complaint } from '../../shared/models/complaint.model';
import { KpiCardComponent } from '../../shared/components/kpi-card/kpi-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge/priority-badge.component';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, KpiCardComponent, StatusBadgeComponent, PriorityBadgeComponent],
  template: `
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800 m-0">Municipal Operations Dashboard</h1>
      <p class="text-sm text-slate-500 mt-1">Real-time waste complaints, worker allocation, and collection analytics.</p>
    </div>

    @if (dashboard(); as d) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <app-kpi-card label="Citizens" [value]="d.totalCitizens" icon="people" />
        <app-kpi-card label="Workers" [value]="d.registeredWorkers" icon="engineering" iconBgClass="bg-blue-100" iconColorClass="text-blue-700" />
        <app-kpi-card label="Total Complaints" [value]="d.totalComplaints" icon="assignment" />
        <app-kpi-card label="Pending" [value]="d.pendingComplaints" icon="pending_actions" iconBgClass="bg-amber-100" iconColorClass="text-amber-700" />
        <app-kpi-card label="Active Tasks" [value]="d.activeCollectionTasks" icon="local_shipping" iconBgClass="bg-indigo-100" iconColorClass="text-indigo-700" />
        <app-kpi-card label="Resolved" [value]="d.resolvedComplaints" icon="task_alt" iconBgClass="bg-green-100" iconColorClass="text-green-700" />
      </div>
    }

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <div class="ww-card p-5">
        <h3 class="text-sm font-semibold text-slate-800 mb-3">Complaints by Month</h3>
        <canvas #monthChart height="180"></canvas>
      </div>
      <div class="ww-card p-5">
        <h3 class="text-sm font-semibold text-slate-800 mb-3">Waste Category Distribution</h3>
        <canvas #categoryChart height="180"></canvas>
      </div>
      <div class="ww-card p-5">
        <h3 class="text-sm font-semibold text-slate-800 mb-3">Complaint Status Distribution</h3>
        <canvas #statusChart height="180"></canvas>
      </div>
      <div class="ww-card p-5">
        <h3 class="text-sm font-semibold text-slate-800 mb-3">Worker Performance (Completed Tasks)</h3>
        <canvas #workerChart height="180"></canvas>
      </div>
    </div>

    <div class="ww-card p-5 mb-6">
      <h3 class="text-sm font-semibold text-slate-800 mb-3">Area-wise Waste Complaints</h3>
      <canvas #areaChart height="120"></canvas>
    </div>

    <!-- Live Citizen Complaints Feed -->
    <div class="ww-card p-5">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h3 class="text-base font-semibold text-slate-800 m-0">Recent Citizen Complaints</h3>
          <p class="text-xs text-slate-500 mt-0.5">Live reports submitted by citizens awaiting review or dispatch.</p>
        </div>
        <a routerLink="/admin/complaints" class="text-xs font-semibold text-green-700 hover:underline">
          Open Complaints &amp; Dispatch →
        </a>
      </div>

      @if (recentComplaints().length === 0) {
        <p class="text-sm text-slate-500 py-6 text-center">No complaints submitted yet.</p>
      } @else {
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-slate-200 text-slate-500">
                <th class="py-2">Ticket</th>
                <th>Complaint</th>
                <th>Citizen</th>
                <th>Area</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (c of recentComplaints(); track c.id) {
                <tr class="hover:bg-slate-50">
                  <td class="py-2.5 font-mono font-semibold text-green-700">
                    <a routerLink="/admin/complaints" class="hover:underline">{{ c.ticketNumber }}</a>
                  </td>
                  <td class="font-semibold text-slate-800">{{ c.title }}<div class="text-slate-400 font-normal">{{ c.categoryName }}</div></td>
                  <td>{{ c.citizenName }}</td>
                  <td>{{ c.location.areaName }}</td>
                  <td><app-priority-badge [level]="c.priorityLevel" [score]="c.priorityScore" /></td>
                  <td><app-status-badge [status]="c.status" /></td>
                  <td class="text-slate-500">{{ c.createdAt | date:'short' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `
})
export class AdminDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('monthChart') monthChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryChart') categoryChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('statusChart') statusChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('workerChart') workerChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('areaChart') areaChartRef!: ElementRef<HTMLCanvasElement>;

  dashboard = signal<AdminDashboard | null>(null);
  recentComplaints = signal<Complaint[]>([]);
  private charts: Chart[] = [];
  private viewReady = false;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.adminService.getDashboard().subscribe((res) => {
      this.dashboard.set(res);
      if (this.viewReady) {
        setTimeout(() => this.renderCharts(res), 50);
      }
    });
    this.adminService.getComplaints({ page: 0, size: 8 }).subscribe((page) => {
      this.recentComplaints.set(page.content);
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    const d = this.dashboard();
    if (d) {
      setTimeout(() => this.renderCharts(d), 50);
    }
  }

  private renderCharts(d: AdminDashboard) {
    this.destroyCharts();
    this.createChart(this.monthChartRef, 'line', 'Complaints', d.complaintsByMonth, '#16A34A');
    this.createChart(this.categoryChartRef, 'doughnut', 'Categories', d.categoryDistribution);
    this.createChart(this.statusChartRef, 'pie', 'Statuses', d.statusDistribution);
    this.createChart(this.workerChartRef, 'bar', 'Completed Tasks', d.workerPerformance, '#166534');
    this.createChart(this.areaChartRef, 'bar', 'Area Complaints', d.areaWiseComplaints, '#16A34A');
  }

  private createChart(
    ref: ElementRef<HTMLCanvasElement> | undefined,
    type: 'line' | 'bar' | 'doughnut' | 'pie',
    label: string,
    points: ChartPoint[],
    singleColor?: string
  ) {
    if (!ref) return;
    const palette = ['#16A34A', '#166534', '#22C55E', '#F59E0B', '#3B82F6', '#DC2626', '#64748B'];
    const chart = new Chart(ref.nativeElement, {
      type,
      data: {
        labels: points.map((p) => p.label),
        datasets: [{
          label,
          data: points.map((p) => p.value),
          backgroundColor: singleColor ?? palette,
          borderColor: singleColor ?? '#FFFFFF',
          tension: 0.3
        }]
      },
      options: { responsive: true, plugins: { legend: { display: type === 'doughnut' || type === 'pie' } } }
    });
    this.charts.push(chart);
  }

  private destroyCharts() {
    this.charts.forEach((c) => c.destroy());
    this.charts = [];
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }
}
