import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriorityLevel } from '../../models/complaint.model';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold" [ngClass]="badgeClass">
      <span>{{ level }}</span>
      @if (score !== undefined) {
        <span class="opacity-75">({{ score }})</span>
      }
    </span>
  `
})
export class PriorityBadgeComponent {
  @Input({ required: true }) level!: PriorityLevel;
  @Input() score?: number;

  get badgeClass(): string {
    switch (this.level) {
      case 'HIGH': return 'bg-red-100 text-red-700';
      case 'MEDIUM': return 'bg-amber-100 text-amber-800';
      case 'LOW': return 'bg-green-100 text-green-800';
    }
  }
}
