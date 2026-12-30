import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CitizenService } from '../services/citizen.service';
import { Complaint } from '../../shared/models/complaint.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge/priority-badge.component';
import { MapViewerComponent } from '../../shared/components/map-viewer/map-viewer.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-complaint-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, StatusBadgeComponent, PriorityBadgeComponent, MapViewerComponent],
  template: `
    @if (complaint(); as c) {
      <div class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span class="font-mono text-xs font-semibold text-green-700">{{ c.ticketNumber }}</span>
          <h1 class="text-2xl font-bold text-slate-800 m-0">{{ c.title }}</h1>
        </div>
        <div class="flex items-center gap-2">
          <app-priority-badge [level]="c.priorityLevel" [score]="c.priorityScore" />
          <app-status-badge [status]="c.status" />
        </div>
      </div>

      @if (c.status !== 'REJECTED') {
        <div class="ww-card p-5 mb-6">
          <div class="grid grid-cols-5 gap-2">
            @for (step of statusSteps; track step.key; let i = $index) {
              <div class="flex flex-col items-center text-center">
                <div class="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold mb-1"
                     [ngClass]="isStepDone(c.status, i) ? 'bg-green-600 text-white' : 'bg-slate-200 text-slate-500'">
                  {{ i + 1 }}
                </div>
                <span class="text-[11px] font-medium"
                      [ngClass]="isStepDone(c.status, i) ? 'text-green-700' : 'text-slate-400'">
                  {{ step.label }}
                </span>
              </div>
            }
          </div>
        </div>
      }

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 flex flex-col gap-6">
          <div class="ww-card p-6">
            <h2 class="text-base font-semibold text-slate-800 mb-3">Complaint Details</h2>
            <p class="text-sm text-slate-600 mb-4">{{ c.description }}</p>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div><span class="text-slate-400 block">Category</span><strong class="text-slate-700">{{ c.categoryName }}</strong></div>
              <div><span class="text-slate-400 block">Quantity</span><strong class="text-slate-700">{{ c.wasteQuantity }}</strong></div>
              <div><span class="text-slate-400 block">Area</span><strong class="text-slate-700">{{ c.location.areaName }}</strong></div>
            </div>
            @if (c.rejectionReason) {
              <div class="mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs">
                <strong>Rejection Reason:</strong> {{ c.rejectionReason }}
              </div>
            }
          </div>

          <div class="ww-card p-6">
            <h2 class="text-base font-semibold text-slate-800 mb-3">Before &amp; After Collection Photos</h2>
            @if (c.images.length === 0) {
              <p class="text-sm text-slate-500">No photographs uploaded.</p>
            } @else {
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                @for (img of c.images; track img.id) {
                  <div class="border border-slate-200 rounded-lg overflow-hidden">
                    <img [src]="fileBase + img.imageUrl" [alt]="img.imageType" class="w-full h-48 object-cover" />
                    <div class="px-3 py-1.5 bg-slate-50 text-xs font-semibold text-slate-600">
                      {{ img.imageType.replace('_', ' ') }}
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          @if (c.status === 'RESOLVED') {
            <div class="ww-card p-6">
              <h2 class="text-base font-semibold text-slate-800 mb-3">Collection Feedback</h2>
              @if (c.feedback; as fb) {
                <div class="text-sm text-slate-700">
                  <p class="font-semibold text-green-700">Rating: {{ fb.rating }} / 5</p>
                  <p class="mt-1 text-slate-600">{{ fb.comments || 'No additional comments.' }}</p>
                </div>
              } @else {
                <div class="flex flex-col gap-3">
                  <div class="flex items-center gap-2">
                    <span class="text-sm text-slate-600">Rating:</span>
                    @for (star of [1, 2, 3, 4, 5]; track star) {
                      <button type="button" (click)="rating = star" class="text-amber-500">
                        <mat-icon>{{ star <= rating ? 'star' : 'star_border' }}</mat-icon>
                      </button>
                    }
                  </div>
                  <textarea [(ngModel)]="comments" rows="2" placeholder="Share your experience..."
                            class="w-full p-2.5 text-sm border border-slate-300 rounded-lg"></textarea>
                  <button mat-flat-button class="ww-btn-primary w-fit" (click)="submitFeedback(c.id)">Submit Feedback</button>
                </div>
              }
            </div>
          }
        </div>

        <div class="flex flex-col gap-6">
          <div class="ww-card p-4">
            <h2 class="text-sm font-semibold text-slate-800 mb-2">Location</h2>
            <p class="text-xs text-slate-500 mb-3">{{ c.location.addressLine }}, {{ c.location.areaName }}</p>
            <app-map-viewer [complaints]="[c]" height="240px" />
          </div>

          @if (c.task; as t) {
            <div class="ww-card p-5">
              <h2 class="text-sm font-semibold text-slate-800 mb-3">Assigned Collection</h2>
              <div class="text-xs flex flex-col gap-2">
                <div><span class="text-slate-400">Worker:</span> <strong>{{ t.workerName }}</strong> ({{ t.employeeCode }})</div>
                @if (t.workerPhone) {
                  <div><span class="text-slate-400">Phone:</span> <strong>{{ t.workerPhone }}</strong></div>
                }
                <div><span class="text-slate-400">Task Status:</span> <strong>{{ t.status }}</strong></div>
                @if (t.workerRemarks) {
                  <div><span class="text-slate-400">Remarks:</span> {{ t.workerRemarks }}</div>
                }
              </div>
            </div>
          }
        </div>
      </div>
    }
  `
})
export class ComplaintDetailComponent implements OnInit {
  complaint = signal<Complaint | null>(null);
  fileBase = environment.fileBaseUrl;
  rating = 5;
  comments = '';
  statusSteps = [
    { key: 'SUBMITTED', label: 'Submitted' },
    { key: 'VERIFIED', label: 'Verified' },
    { key: 'ASSIGNED', label: 'Assigned' },
    { key: 'IN_PROGRESS', label: 'In Progress' },
    { key: 'RESOLVED', label: 'Resolved' }
  ];

  isStepDone(status: string, index: number): boolean {
    const currentIdx = this.statusSteps.findIndex((s) => s.key === status);
    return currentIdx >= index;
  }

  constructor(
    private route: ActivatedRoute,
    private citizenService: CitizenService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.citizenService.getComplaintDetail(id).subscribe((res) => this.complaint.set(res));
  }

  submitFeedback(complaintId: number) {
    this.citizenService.submitFeedback(complaintId, this.rating, this.comments).subscribe((fb) => {
      this.snackBar.open('Thank you for your feedback!', 'Close', { duration: 3000 });
      const current = this.complaint();
      if (current) {
        this.complaint.set({ ...current, feedback: fb });
      }
    });
  }
}
