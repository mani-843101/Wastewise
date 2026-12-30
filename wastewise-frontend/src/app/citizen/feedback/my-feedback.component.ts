import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CitizenService } from '../services/citizen.service';
import { Feedback } from '../../shared/models/complaint.model';

@Component({
  selector: 'app-my-feedback',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  template: `
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800 m-0">My Feedback History</h1>
      <p class="text-sm text-slate-500 mt-1">Review all ratings and comments you submitted for resolved waste collections.</p>
    </div>

    @if (feedbackList().length === 0) {
      <div class="ww-card p-10 text-center text-sm text-slate-500">
        You haven't submitted any feedback yet. Once a complaint is <strong>RESOLVED</strong>, open it to rate the collection service.
      </div>
    } @else {
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        @for (fb of feedbackList(); track fb.id) {
          <div class="ww-card p-5 flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <a [routerLink]="['/citizen/complaints', fb.complaintId]"
                 class="font-mono text-xs font-semibold text-green-700 hover:underline">
                {{ fb.ticketNumber }}
              </a>
              <div class="flex items-center text-amber-500">
                @for (star of [1, 2, 3, 4, 5]; track star) {
                  <mat-icon class="!text-lg !w-5 !h-5">{{ star <= fb.rating ? 'star' : 'star_border' }}</mat-icon>
                }
              </div>
            </div>
            <p class="text-sm text-slate-700 m-0">{{ fb.comments || 'No additional comments provided.' }}</p>
            <div class="text-xs text-slate-400 pt-2 border-t border-slate-100">
              Submitted {{ fb.createdAt | date:'medium' }}
            </div>
          </div>
        }
      </div>
    }
  `
})
export class MyFeedbackComponent implements OnInit {
  feedbackList = signal<Feedback[]>([]);

  constructor(private citizenService: CitizenService) {}

  ngOnInit(): void {
    this.citizenService.getMyFeedback(0, 50).subscribe((page) => {
      this.feedbackList.set(page.content);
    });
  }
}
