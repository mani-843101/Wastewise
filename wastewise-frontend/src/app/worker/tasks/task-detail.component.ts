import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WorkerService } from '../services/worker.service';
import { Complaint } from '../../shared/models/complaint.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge/priority-badge.component';
import { MapViewerComponent } from '../../shared/components/map-viewer/map-viewer.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, StatusBadgeComponent, PriorityBadgeComponent, MapViewerComponent],
  template: `
    @if (complaint(); as c) {
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span class="font-mono text-xs font-semibold text-green-700">{{ c.ticketNumber }}</span>
          <h1 class="text-2xl font-bold text-slate-800 m-0">{{ c.title }}</h1>
        </div>
        <div class="flex items-center gap-2">
          <app-priority-badge [level]="c.priorityLevel" [score]="c.priorityScore" />
          @if (c.task) {
            <app-status-badge [status]="c.task.status" />
          }
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="ww-card p-6 flex flex-col gap-4">
          <p class="text-sm text-slate-600 m-0">{{ c.description }}</p>
          <div class="text-xs text-slate-500">
            <strong>Address:</strong> {{ c.location.addressLine }}, {{ c.location.areaName }}
          </div>

          <app-map-viewer [complaints]="[c]" height="260px" />

          @if (c.images.length > 0) {
            <div>
              <h3 class="text-xs font-semibold text-slate-700 mb-2">Site Photographs</h3>
              <div class="grid grid-cols-2 gap-2">
                @for (img of c.images; track img.id) {
                  <img [src]="fileBase + img.imageUrl" class="w-full h-32 object-cover rounded-lg border border-slate-200" />
                }
              </div>
            </div>
          }
        </div>

        @if (c.task; as t) {
          <div class="ww-card p-6 h-fit flex flex-col gap-4">
            <h2 class="text-base font-semibold text-slate-800 m-0">Task Actions</h2>

            @if (t.status === 'ASSIGNED') {
              <button mat-flat-button class="ww-btn-primary !h-11" (click)="accept(t.id)">Accept Task</button>
            }

            @if (t.status === 'ASSIGNED' || t.status === 'ACCEPTED') {
              <button mat-flat-button color="accent" class="!h-11" (click)="start(t.id)">Start Collection (In Progress)</button>
            }

            @if (t.status === 'IN_PROGRESS') {
              <div class="p-4 bg-slate-50 rounded-xl flex flex-col gap-3">
                <label class="text-xs font-semibold text-slate-700">Upload After-Collection Proof Photo (Required)</label>
                <input type="file" accept="image/jpeg,image/png,image/webp" (change)="onFileSelected($event)" class="text-xs" />
                <textarea [(ngModel)]="remarks" rows="2" placeholder="Collection remarks..."
                          class="w-full p-2.5 text-sm border border-slate-300 rounded-lg bg-white"></textarea>
                <button mat-flat-button class="ww-btn-primary !h-11" [disabled]="!proofPhoto" (click)="complete(t.id)">
                  Mark Task Completed
                </button>
              </div>
            }

            @if (t.status === 'COMPLETED') {
              <div class="p-4 bg-green-50 text-green-800 rounded-xl text-sm">
                <strong>Completed!</strong> {{ t.workerRemarks || 'No remarks.' }}
              </div>
            }
          </div>
        }
      </div>
    }
  `
})
export class TaskDetailComponent implements OnInit {
  complaint = signal<Complaint | null>(null);
  fileBase = environment.fileBaseUrl;
  remarks = '';
  proofPhoto?: File;
  private taskId!: number;

  constructor(private route: ActivatedRoute, private workerService: WorkerService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.taskId = Number(this.route.snapshot.paramMap.get('id'));
    this.load();
  }

  load() {
    this.workerService.getTaskComplaintDetail(this.taskId).subscribe((res) => this.complaint.set(res));
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.proofPhoto = input.files?.[0];
  }

  accept(taskId: number) {
    this.workerService.acceptTask(taskId).subscribe(() => {
      this.snackBar.open('Task accepted', 'Close', { duration: 2500 });
      this.load();
    });
  }

  start(taskId: number) {
    this.workerService.startTask(taskId).subscribe(() => {
      this.snackBar.open('Collection started', 'Close', { duration: 2500 });
      this.load();
    });
  }

  complete(taskId: number) {
    if (!this.proofPhoto) return;
    this.workerService.completeTask(taskId, this.remarks, this.proofPhoto).subscribe(() => {
      this.snackBar.open('Task completed & complaint resolved!', 'Close', { duration: 3500 });
      this.load();
    });
  }
}
