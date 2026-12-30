import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AdminService } from '../services/admin.service';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule],
  template: `
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800 m-0">Municipal Reports &amp; Exports</h1>
      <p class="text-sm text-slate-500 mt-1">Generate daily, weekly, or monthly waste collection reports in CSV or PDF format.</p>
    </div>

    <div class="ww-card p-6 max-w-xl">
      <label class="block text-xs font-semibold text-slate-600 mb-2">Report Period</label>
      <select [(ngModel)]="period" class="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white mb-6">
        <option value="daily">Daily (Today)</option>
        <option value="weekly">Weekly (Last 7 Days)</option>
        <option value="monthly">Monthly (Last 30 Days)</option>
        <option value="all">All Time</option>
      </select>

      <div class="flex flex-wrap gap-3">
        <button mat-flat-button class="ww-btn-primary !rounded-lg" (click)="export('csv')">
          <mat-icon>table_view</mat-icon>
          Export CSV
        </button>
        <button mat-stroked-button class="!rounded-lg" (click)="export('pdf')">
          <mat-icon>picture_as_pdf</mat-icon>
          Export PDF
        </button>
      </div>
    </div>
  `
})
export class AdminReportsComponent {
  period = 'monthly';

  constructor(private adminService: AdminService) {}

  export(format: 'csv' | 'pdf') {
    this.adminService.downloadReport(format, this.period).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wastewise-report-${this.period}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
