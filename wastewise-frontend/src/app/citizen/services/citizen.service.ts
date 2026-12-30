import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CitizenDashboard, PageResponse } from '../../shared/models/analytics.model';
import { Complaint, Feedback, WasteCategory } from '../../shared/models/complaint.model';

@Injectable({ providedIn: 'root' })
export class CitizenService {
  private readonly baseUrl = `${environment.apiUrl}/citizen`;

  constructor(private http: HttpClient) {}

  getCategories() {
    return this.http.get<WasteCategory[]>(`${environment.apiUrl}/categories`);
  }

  getDashboard() {
    return this.http.get<CitizenDashboard>(`${this.baseUrl}/dashboard`);
  }

  submitComplaint(payload: Record<string, unknown>, files: File[]) {
    const formData = new FormData();
    formData.append('complaint', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    for (const file of files) {
      formData.append('images', file);
    }
    return this.http.post<Complaint>(`${this.baseUrl}/complaints`, formData);
  }

  getMyComplaints(query = '', page = 0, size = 10) {
    const q = query ? `&query=${encodeURIComponent(query)}` : '';
    return this.http.get<PageResponse<Complaint>>(`${this.baseUrl}/complaints?page=${page}&size=${size}${q}`);
  }

  getComplaintDetail(id: number) {
    return this.http.get<Complaint>(`${this.baseUrl}/complaints/${id}`);
  }

  submitFeedback(complaintId: number, rating: number, comments: string) {
    return this.http.post<Feedback>(`${this.baseUrl}/complaints/${complaintId}/feedback`, { rating, comments });
  }

  getMyFeedback(page = 0, size = 10) {
    return this.http.get<PageResponse<Feedback>>(`${this.baseUrl}/feedback?page=${page}&size=${size}`);
  }
}
