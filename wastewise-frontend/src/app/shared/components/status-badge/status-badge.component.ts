import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold" [ngClass]="badgeClass">
      {{ status.replace('_', ' ') }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: string;

  get badgeClass(): string {
    switch (this.status) {
      case 'SUBMITTED': return 'bg-slate-100 text-slate-700';
      case 'VERIFIED': return 'bg-blue-100 text-blue-700';
      case 'ASSIGNED':
      case 'ACCEPTED': return 'bg-indigo-100 text-indigo-700';
      case 'IN_PROGRESS': return 'bg-amber-100 text-amber-800';
      case 'RESOLVED':
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  }
}
