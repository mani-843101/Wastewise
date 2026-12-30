import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../services/admin.service';
import { Complaint, ComplaintStatus, PriorityAudit, WasteCategory } from '../../shared/models/complaint.model';
import { WorkerRecommendation } from '../../shared/models/user.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge/priority-badge.component';
import { MapViewerComponent } from '../../shared/components/map-viewer/map-viewer.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-admin-complaints',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    StatusBadgeComponent,
    PriorityBadgeComponent,
    MapViewerComponent
  ],
  template: `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 m-0">Complaints &amp; Task Dispatch</h1>
        <p class="text-sm text-slate-500 mt-1">Verify reports, override priority with audit, and assign recommended workers.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <select [(ngModel)]="statusFilter" (change)="load()" class="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
          <option value="">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="VERIFIED">Verified</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <select [(ngModel)]="categoryFilter" (change)="load()" class="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
          <option value="">All Categories</option>
          @for (cat of categories(); track cat.id) {
            <option [value]="cat.id">{{ cat.name }}</option>
          }
        </select>
        <input type="text" [(ngModel)]="areaFilter" (keyup.enter)="load()" placeholder="Filter by area..."
               class="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white" />
        <button mat-flat-button class="ww-btn-primary !rounded-lg" (click)="load()">Apply</button>
      </div>
    </div>

    <div class="mb-6">
      <app-map-viewer [complaints]="complaints()" height="300px" />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Complaint List -->
      <div class="lg:col-span-2 flex flex-col gap-3">
        @for (c of complaints(); track c.id) {
          <div (click)="selectComplaint(c)"
               class="ww-card p-4 cursor-pointer transition-all hover:border-green-500"
               [class.ring-2]="selected()?.id === c.id"
               [class.ring-green-600]="selected()?.id === c.id">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span class="font-mono text-xs font-semibold text-green-700">{{ c.ticketNumber }}</span>
                <h3 class="text-sm font-bold text-slate-800 m-0">{{ c.title }}</h3>
                <p class="text-xs text-slate-500 mt-0.5">{{ c.categoryName }} &bull; {{ c.location.areaName }} &bull; Citizen: {{ c.citizenName }}</p>
              </div>
              <div class="flex items-center gap-2">
                <app-priority-badge [level]="c.priorityLevel" [score]="c.priorityScore" />
                <app-status-badge [status]="c.status" />
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Action Panel -->
      <div class="ww-card p-5 h-fit sticky top-4">
        @if (selected(); as c) {
          <div class="flex items-start justify-between gap-2 mb-2">
            <div>
              <h2 class="text-base font-bold text-slate-800 m-0">{{ c.ticketNumber }}</h2>
              <p class="text-xs font-semibold text-slate-700 m-0">{{ c.title }}</p>
            </div>
            <app-status-badge [status]="c.status" />
          </div>
          <p class="text-xs text-slate-500 mb-3">{{ c.description }}</p>

          <div class="p-2.5 rounded-lg bg-green-50/70 border border-green-100 text-xs mb-3">
            <div class="font-semibold text-green-800 mb-0.5">Reported By (Citizen)</div>
            <div class="text-slate-700">{{ c.citizenName }} @if (c.citizenPhone) { &bull; {{ c.citizenPhone }} }</div>
            <div class="text-slate-500">{{ c.location.addressLine }}, {{ c.location.areaName }} @if (c.location.city) { , {{ c.location.city }} }</div>
          </div>

          @if (c.images.length > 0) {
            <div class="grid grid-cols-2 gap-2 mb-4">
              @for (img of c.images; track img.id) {
                <img [src]="fileBase + img.imageUrl" class="w-full h-24 object-cover rounded-lg border border-slate-200" />
              }
            </div>
          }

          <!-- Verify / Reject -->
          @if (c.status === 'SUBMITTED') {
            <div class="p-3 bg-slate-50 rounded-lg mb-4 flex flex-col gap-2">
              <div class="text-xs font-semibold text-slate-700">Verification</div>
              <input type="text" [(ngModel)]="rejectionReason" placeholder="Rejection reason (if rejecting)"
                     class="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white" />
              <div class="flex gap-2">
                <button mat-flat-button class="ww-btn-primary !text-xs flex-1" (click)="verify(c.id, true)">Verify</button>
                <button mat-stroked-button color="warn" class="!text-xs flex-1" (click)="verify(c.id, false)">Reject</button>
              </div>
            </div>
          }

          <!-- Priority Override -->
          <div class="p-3 bg-slate-50 rounded-lg mb-4 flex flex-col gap-2">
            <div class="text-xs font-semibold text-slate-700">Override Priority (Current: {{ c.priorityScore }})</div>
            <div class="flex gap-2">
              <input type="number" min="0" max="100" [(ngModel)]="overrideScore" placeholder="0-100"
                     class="w-20 px-2 py-1.5 text-xs border border-slate-300 rounded bg-white" />
              <input type="text" [(ngModel)]="overrideReason" placeholder="Mandatory audit reason"
                     class="flex-1 px-2 py-1.5 text-xs border border-slate-300 rounded bg-white" />
            </div>
            <button mat-stroked-button class="!text-xs" (click)="overridePriority(c.id)">Save Priority Override</button>
          </div>

          <!-- Smart Worker Recommendation -->
          @if (c.status === 'SUBMITTED' || c.status === 'VERIFIED') {
            <div class="border-t border-slate-100 pt-4">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-semibold text-slate-800">Recommended Workers</span>
                <button mat-button class="!text-xs !text-green-700" (click)="loadRecommendations(c.id)">Refresh</button>
              </div>

              @for (w of recommendations(); track w.workerProfileId) {
                <div class="p-2.5 mb-2 border rounded-lg text-xs flex items-center justify-between gap-2"
                     [ngClass]="w.serviceAreaMatch ? 'border-green-300 bg-green-50/50' : 'border-slate-200'">
                  <div>
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="font-semibold text-slate-800">{{ w.fullName }} ({{ w.employeeCode }})</span>
                      @if (w.serviceAreaMatch) {
                        <span class="px-1.5 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-semibold">
                          Locality Match
                        </span>
                      }
                    </div>
                    <div class="text-slate-500 mt-0.5">
                      {{ w.serviceArea }} &bull; {{ w.availability }} &bull; Active: {{ w.activeTaskCount }} &bull; Score: {{ w.recommendationScore }}
                    </div>
                  </div>
                  <button mat-flat-button class="ww-btn-primary !text-xs !px-3" (click)="assignWorker(c.id, w.workerProfileId)">
                    Assign
                  </button>
                </div>
              } @empty {
                <div class="p-3 rounded-lg bg-slate-50 text-xs text-slate-600 flex flex-col gap-2">
                  <span>No available workers registered yet.</span>
                  <a routerLink="/admin/users" class="font-semibold text-green-700 hover:underline">Register a Worker →</a>
                </div>
              }
            </div>
          }

          <!-- Assignment & Task History Timeline -->
          @if (c.task; as t) {
            <div class="border-t border-slate-100 pt-4 mt-4">
              <div class="text-xs font-semibold text-slate-800 mb-2">Assignment &amp; Task History</div>
              <div class="text-xs text-slate-600 mb-2">
                Assigned to <strong>{{ t.workerName }}</strong> ({{ t.employeeCode }}) &bull;
                <span class="font-semibold text-green-700">{{ t.status }}</span>
              </div>
              <div class="flex flex-col gap-2 pl-2 border-l-2 border-green-200">
                @for (h of t.history; track h.id) {
                  <div class="text-[11px]">
                    <div class="font-semibold text-slate-700">{{ h.newStatus }} <span class="font-normal text-slate-400">by {{ h.changedByName }}</span></div>
                    <div class="text-slate-500">{{ h.notes || '-' }}</div>
                    <div class="text-slate-400">{{ h.changedAt | date:'short' }}</div>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Priority Override Audit Trail -->
          @if (priorityAudits().length > 0) {
            <div class="border-t border-slate-100 pt-4 mt-4">
              <div class="text-xs font-semibold text-slate-800 mb-2">Priority Audit Log ({{ priorityAudits().length }})</div>
              <div class="flex flex-col gap-2">
                @for (a of priorityAudits(); track a.id) {
                  <div class="p-2 rounded-lg bg-amber-50/70 border border-amber-100 text-[11px]">
                    <div class="font-semibold text-slate-800">
                      {{ a.previousScore }} ({{ a.previousLevel }}) → {{ a.newScore }} ({{ a.newLevel }})
                    </div>
                    <div class="text-slate-600 mt-0.5">Reason: {{ a.reason }}</div>
                    <div class="text-slate-400 mt-0.5">{{ a.adminName }} &bull; {{ a.overriddenAt | date:'short' }}</div>
                  </div>
                }
              </div>
            </div>
          }
        } @else {
          <div class="py-12 text-center text-sm text-slate-500">
            Select a complaint from the list to inspect details, verify, or dispatch a worker.
          </div>
        }
      </div>
    </div>
  `
})
export class AdminComplaintsComponent implements OnInit {
  complaints = signal<Complaint[]>([]);
  categories = signal<WasteCategory[]>([]);
  selected = signal<Complaint | null>(null);
  recommendations = signal<WorkerRecommendation[]>([]);
  priorityAudits = signal<PriorityAudit[]>([]);
  statusFilter: ComplaintStatus | '' = '';
  categoryFilter: number | '' = '';
  areaFilter = '';
  rejectionReason = '';
  overrideScore = 75;
  overrideReason = '';
  fileBase = environment.fileBaseUrl;

  constructor(private adminService: AdminService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.adminService.getCategories().subscribe((cats) => this.categories.set(cats));
    this.load();
  }

  load() {
    this.adminService.getComplaints({
      status: this.statusFilter,
      categoryId: this.categoryFilter,
      area: this.areaFilter
    }).subscribe((page) => {
      this.complaints.set(page.content);
    });
  }

  selectComplaint(c: Complaint) {
    this.selected.set(c);
    this.overrideScore = c.priorityScore;
    this.loadPriorityAudits(c.id);
    if (c.status === 'SUBMITTED' || c.status === 'VERIFIED') {
      this.loadRecommendations(c.id);
    } else {
      this.recommendations.set([]);
    }
  }

  loadPriorityAudits(complaintId: number) {
    this.adminService.getPriorityAudits(complaintId).subscribe((audits) => this.priorityAudits.set(audits));
  }

  loadRecommendations(complaintId: number) {
    this.adminService.recommendWorkers(complaintId).subscribe((recs) => this.recommendations.set(recs));
  }

  verify(id: number, approved: boolean) {
    this.adminService.verifyOrReject(id, approved, this.rejectionReason).subscribe((updated) => {
      this.snackBar.open(approved ? 'Complaint verified' : 'Complaint rejected', 'Close', { duration: 3000 });
      this.selected.set(updated);
      this.load();
    });
  }

  overridePriority(id: number) {
    if (!this.overrideReason.trim()) {
      this.snackBar.open('Please enter a mandatory audit reason', 'Close', { duration: 3000 });
      return;
    }
    this.adminService.overridePriority(id, this.overrideScore, this.overrideReason).subscribe((updated) => {
      this.snackBar.open('Priority overridden & audited', 'Close', { duration: 3000 });
      this.overrideReason = '';
      this.selected.set(updated);
      this.loadPriorityAudits(id);
      this.load();
    });
  }

  assignWorker(complaintId: number, workerId: number) {
    this.adminService.assignTask(complaintId, workerId).subscribe(() => {
      this.snackBar.open('Worker assigned successfully!', 'Close', { duration: 3500 });
      this.selected.set(null);
      this.load();
    });
  }
}
