import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="ww-card p-5 flex items-center justify-between transition-shadow hover:shadow-md">
      <div>
        <p class="text-xs font-medium uppercase tracking-wider text-slate-500">{{ label }}</p>
        <p class="mt-2 text-2xl font-bold text-slate-800">{{ value }}</p>
        @if (subtitle) {
          <p class="mt-1 text-xs text-slate-500">{{ subtitle }}</p>
        }
      </div>
      <div class="h-12 w-12 rounded-xl flex items-center justify-center" [ngClass]="iconBgClass">
        <mat-icon [ngClass]="iconColorClass">{{ icon }}</mat-icon>
      </div>
    </div>
  `
})
export class KpiCardComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: string | number;
  @Input() subtitle?: string;
  @Input() icon = 'analytics';
  @Input() iconBgClass = 'bg-green-100';
  @Input() iconColorClass = 'text-green-700';
}
