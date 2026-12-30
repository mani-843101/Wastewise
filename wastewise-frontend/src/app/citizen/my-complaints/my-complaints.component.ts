import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CitizenService } from '../services/citizen.service';
import { Complaint } from '../../shared/models/complaint.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-my-complaints',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    StatusBadgeComponent
  ],
  template: `
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 m-0">My Complaints</h1>
        <p class="text-sm text-slate-500 mt-1">Search and track every waste complaint you have submitted.</p>
      </div>
      <div class="flex items-center gap-2">
        <input type="text" [(ngModel)]="searchQuery" (keyup.enter)="load()"
               placeholder="Search by title or ticket..."
               class="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-green-600" />
        <button mat-flat-button class="ww-btn-primary !rounded-lg" (click)="load()">Search</button>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      @for (c of complaints(); track c.id) {
        <a [routerLink]="['/citizen/complaints', c.id]" class="ww-card p-5 block hover:shadow-md transition-shadow">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="font-mono text-xs font-semibold text-green-700">{{ c.ticketNumber }}</span>
              <h3 class="text-base font-semibold text-slate-800 mt-0.5 mb-1">{{ c.title }}</h3>
            </div>
            <app-status-badge [status]="c.status" />
          </div>
          <p class="text-xs text-slate-500 line-clamp-2 mb-3">{{ c.description }}</p>
          <div class="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
            <span>{{ c.categoryName }} &bull; {{ c.location.areaName }}</span>
            <span>{{ c.createdAt | date:'mediumDate' }}</span>
          </div>
        </a>
      }
    </div>
  `
})
export class MyComplaintsComponent implements OnInit {
  complaints = signal<Complaint[]>([]);
  searchQuery = '';

  constructor(private citizenService: CitizenService) {}

  ngOnInit(): void {
    this.load();
  }

  load() {
    this.citizenService.getMyComplaints(this.searchQuery, 0, 20).subscribe((page) => {
      this.complaints.set(page.content);
    });
  }
}
