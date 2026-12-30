import { Complaint, CollectionTask } from './complaint.model';

export interface ChartPoint {
  label: string;
  value: number;
}

export interface CitizenDashboard {
  totalComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  recentComplaints: Complaint[];
}

export interface AdminDashboard {
  totalCitizens: number;
  registeredWorkers: number;
  totalComplaints: number;
  pendingComplaints: number;
  resolvedComplaints: number;
  activeCollectionTasks: number;
  complaintsByMonth: ChartPoint[];
  categoryDistribution: ChartPoint[];
  statusDistribution: ChartPoint[];
  workerPerformance: ChartPoint[];
  areaWiseComplaints: ChartPoint[];
}

export interface WorkerDashboard {
  assignedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  availability: 'AVAILABLE' | 'BUSY' | 'OFF_DUTY';
  activeTasks: CollectionTask[];
}

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  referenceId?: number;
  read: boolean;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
