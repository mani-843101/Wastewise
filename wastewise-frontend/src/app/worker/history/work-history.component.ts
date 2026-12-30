import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkerService } from '../services/worker.service';
import { CollectionTask } from '../../shared/models/complaint.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-work-history',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent],
  template: `
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800 m-0">Work History</h1>
      <p class="text-sm text-slate-500 mt-1">Review all completed and historical collection tasks.</p>
    </div>

    <div class="ww-card p-5 overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead>
          <tr class="border-b border-slate-200 text-slate-500">
            <th class="py-2">Ticket</th><th>Title</th><th>Status</th><th>Assigned</th><th>Completed</th><th>Remarks</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          @for (t of tasks(); track t.id) {
            <tr>
              <td class="py-3 font-mono font-semibold text-green-700">{{ t.ticketNumber }}</td>
              <td class="font-semibold text-slate-800">{{ t.complaintTitle }}</td>
              <td><app-status-badge [status]="t.status" /></td>
              <td>{{ t.assignedAt | date:'short' }}</td>
              <td>{{ t.completedAt ? (t.completedAt | date:'short') : '-' }}</td>
              <td>{{ t.workerRemarks || '-' }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class WorkHistoryComponent implements OnInit {
  tasks = signal<CollectionTask[]>([]);

  constructor(private workerService: WorkerService) {}

  ngOnInit(): void {
    this.workerService.getTasks(undefined, 0, 50).subscribe((page) => this.tasks.set(page.content));
  }
}
