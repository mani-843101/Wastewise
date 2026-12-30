import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { NotificationService } from '../../../core/services/notification.service';
import { AppNotification } from '../../models/analytics.model';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatMenuModule, MatBadgeModule],
  template: `
    <button mat-icon-button [matMenuTriggerFor]="notifMenu" (click)="loadNotifications()" aria-label="Notifications">
      <mat-icon [matBadge]="notifService.unreadCount() || null" matBadgeColor="warn" matBadgeSize="small">
        notifications
      </mat-icon>
    </button>

    <mat-menu #notifMenu="matMenu" class="w-80">
      <div class="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
        <span class="font-semibold text-sm text-slate-800">Notifications</span>
        <span class="text-xs text-slate-500">{{ notifService.unreadCount() }} unread</span>
      </div>
      @if (notifications().length === 0) {
        <div class="px-4 py-6 text-center text-xs text-slate-500">No notifications yet.</div>
      } @else {
        @for (n of notifications(); track n.id) {
          <button mat-menu-item (click)="markRead(n)" class="!h-auto !py-2.5 !whitespace-normal border-b border-slate-50">
            <div class="flex flex-col text-left">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold text-slate-800">{{ n.title }}</span>
                @if (!n.read) {
                  <span class="h-2 w-2 rounded-full bg-green-600 shrink-0"></span>
                }
              </div>
              <span class="text-xs text-slate-600 mt-0.5 leading-snug">{{ n.message }}</span>
            </div>
          </button>
        }
      }
    </mat-menu>
  `
})
export class NotificationBellComponent implements OnInit {
  notifications = signal<AppNotification[]>([]);

  constructor(public notifService: NotificationService) {}

  ngOnInit(): void {
    this.notifService.refreshUnreadCount().subscribe();
  }

  loadNotifications() {
    this.notifService.getNotifications(0, 8).subscribe((page) => {
      this.notifications.set(page.content);
    });
  }

  markRead(n: AppNotification) {
    if (!n.read) {
      this.notifService.markAsRead(n.id).subscribe(() => {
        n.read = true;
      });
    }
  }
}
