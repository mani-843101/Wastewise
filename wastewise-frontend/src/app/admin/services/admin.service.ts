import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AdminDashboard, PageResponse } from '../../shared/models/analytics.model';
import { CollectionTask, Complaint, ComplaintStatus, PriorityAudit, WasteCategory } from '../../shared/models/complaint.model';
import { UserSummary, WorkerProfile, WorkerRecommendation } from '../../shared/models/user.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly baseUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  getDashboard() {
    return this.http.get<AdminDashboard>(`${this.baseUrl}/dashboard`);
  }

  getCategories() {
    return this.http.get<WasteCategory[]>(`${environment.apiUrl}/categories`);
  }

  getComplaints(filters: { status?: ComplaintStatus | ''; categoryId?: number | ''; area?: string; page?: number; size?: number }) {
    let params = new HttpParams()
      .set('page', filters.page ?? 0)
      .set('size', filters.size ?? 20);
    if (filters.status) params = params.set('status', filters.status);
    if (filters.categoryId) params = params.set('categoryId', filters.categoryId);
    if (filters.area) params = params.set('area', filters.area);
    return this.http.get<PageResponse<Complaint>>(`${this.baseUrl}/complaints`, { params });
  }

  verifyOrReject(complaintId: number, approved: boolean, rejectionReason?: string) {
    return this.http.patch<Complaint>(`${this.baseUrl}/complaints/${complaintId}/verify`, { approved, rejectionReason });
  }

  overridePriority(complaintId: number, newScore: number, reason: string) {
    return this.http.patch<Complaint>(`${this.baseUrl}/complaints/${complaintId}/priority`, { newScore, reason });
  }

  getPriorityAudits(complaintId: number) {
    return this.http.get<PriorityAudit[]>(`${this.baseUrl}/complaints/${complaintId}/priority-audits`);
  }

  recommendWorkers(complaintId: number) {
    return this.http.get<WorkerRecommendation[]>(`${this.baseUrl}/complaints/${complaintId}/recommend-workers`);
  }

  assignTask(complaintId: number, workerId: number, notes?: string) {
    return this.http.post<CollectionTask>(`${this.baseUrl}/tasks/assign`, { complaintId, workerId, notes });
  }

  getCitizens(page = 0, size = 20) {
    return this.http.get<PageResponse<UserSummary>>(`${this.baseUrl}/citizens?page=${page}&size=${size}`);
  }

  getWorkers() {
    return this.http.get<WorkerProfile[]>(`${this.baseUrl}/workers`);
  }

  registerWorker(payload: Record<string, unknown>) {
    return this.http.post<WorkerProfile>(`${this.baseUrl}/workers`, payload);
  }

  toggleUserStatus(userId: number, active: boolean) {
    return this.http.patch<UserSummary>(`${this.baseUrl}/users/${userId}/status?active=${active}`, {});
  }

  downloadReport(format: 'csv' | 'pdf', period: string) {
    return this.http.get(`${this.baseUrl}/reports/${format}?period=${period}`, { responseType: 'blob' });
  }
}
