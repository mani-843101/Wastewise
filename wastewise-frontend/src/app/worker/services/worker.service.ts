import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { PageResponse, WorkerDashboard } from '../../shared/models/analytics.model';
import { CollectionTask, Complaint } from '../../shared/models/complaint.model';

@Injectable({ providedIn: 'root' })
export class WorkerService {
  private readonly baseUrl = `${environment.apiUrl}/worker`;

  constructor(private http: HttpClient) {}

  getDashboard() {
    return this.http.get<WorkerDashboard>(`${this.baseUrl}/dashboard`);
  }

  getTasks(status?: string, page = 0, size = 20) {
    const s = status ? `&status=${status}` : '';
    return this.http.get<PageResponse<CollectionTask>>(`${this.baseUrl}/tasks?page=${page}&size=${size}${s}`);
  }

  getTaskComplaintDetail(taskId: number) {
    return this.http.get<Complaint>(`${this.baseUrl}/tasks/${taskId}`);
  }

  acceptTask(taskId: number) {
    return this.http.patch<CollectionTask>(`${this.baseUrl}/tasks/${taskId}/accept`, {});
  }

  startTask(taskId: number) {
    return this.http.patch<CollectionTask>(`${this.baseUrl}/tasks/${taskId}/start`, {});
  }

  completeTask(taskId: number, remarks: string, photo: File) {
    const formData = new FormData();
    formData.append('photo', photo);
    return this.http.post<CollectionTask>(
      `${this.baseUrl}/tasks/${taskId}/complete?remarks=${encodeURIComponent(remarks || '')}`,
      formData
    );
  }

  updateAvailability(availability: 'AVAILABLE' | 'BUSY' | 'OFF_DUTY') {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/availability`, { availability });
  }
}
