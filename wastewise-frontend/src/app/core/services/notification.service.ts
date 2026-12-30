import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppNotification, PageResponse } from '../../shared/models/analytics.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly baseUrl = `${environment.apiUrl}/notifications`;
  readonly unreadCount = signal<number>(0);

  constructor(private http: HttpClient) {}

  getNotifications(page = 0, size = 15) {
    return this.http.get<PageResponse<AppNotification>>(`${this.baseUrl}?page=${page}&size=${size}`);
  }

  refreshUnreadCount() {
    return this.http.get<{ unreadCount: number }>(`${this.baseUrl}/unread-count`).pipe(
      tap((res) => this.unreadCount.set(res.unreadCount))
    );
  }

  markAsRead(id: number) {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/${id}/read`, {}).pipe(
      tap(() => {
        const current = this.unreadCount();
        if (current > 0) this.unreadCount.set(current - 1);
      })
    );
  }
}
