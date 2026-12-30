import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WorkerService } from '../services/worker.service';
import { CollectionTask } from '../../shared/models/complaint.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-my-tasks',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800 m-0">My Assigned Tasks</h1>
      <p class="text-sm text-slate-500 mt-1">Tap any task to view location on the map and update collection progress.</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      @for (t of tasks(); track t.id) {
        <a [routerLink]="['/worker/tasks', t.id]" class="ww-card p-5 block hover:shadow-md transition-shadow">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="font-mono text-xs font-semibold text-green-700">{{ t.ticketNumber }}</span>
              <h3 class="text-base font-semibold text-slate-800 mt-0.5">{{ t.complaintTitle }}</h3>
            </div>
            <app-status-badge [status]="t.status" />
          </div>
          <div class="text-xs text-slate-500 mt-3">Assigned: {{ t.assignedAt | date:'medium' }}</div>
        </a>
      } @empty {
        <div class="ww-card p-8 text-center text-sm text-slate-500 md:col-span-2">No tasks assigned yet.</div>
      }
    </div>
  `
})
export class MyTasksComponent implements OnInit {
  tasks = signal<CollectionTask[]>([]);

  constructor(private workerService: WorkerService) {}

  ngOnInit(): void {
    this.workerService.getTasks().subscribe((page) => this.tasks.set(page.content));
  }
}
