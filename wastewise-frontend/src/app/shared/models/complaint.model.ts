export type ComplaintStatus = 'SUBMITTED' | 'VERIFIED' | 'REJECTED' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';
export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type WasteQuantity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface WasteCategory {
  id: number;
  name: string;
  description: string;
  baseHealthRiskScore: number;
}

export interface LocationInfo {
  id: number;
  addressLine: string;
  areaName: string;
  city?: string;
  postalCode?: string;
  latitude: number;
  longitude: number;
  sensitiveZone: boolean;
}

export interface ComplaintImage {
  id: number;
  fileName: string;
  imageUrl: string;
  imageType: 'BEFORE_COLLECTION' | 'AFTER_COLLECTION';
  uploadedAt: string;
}

export interface Feedback {
  id: number;
  complaintId: number;
  ticketNumber: string;
  rating: number;
  comments?: string;
  createdAt: string;
}

export interface PriorityAudit {
  id: number;
  adminName: string;
  previousScore: number;
  newScore: number;
  previousLevel: PriorityLevel;
  newLevel: PriorityLevel;
  reason: string;
  overriddenAt: string;
}

export interface Complaint {
  id: number;
  ticketNumber: string;
  title: string;
  description: string;
  categoryName: string;
  categoryId: number;
  wasteQuantity: WasteQuantity;
  status: ComplaintStatus;
  priorityScore: number;
  priorityLevel: PriorityLevel;
  rejectionReason?: string;
  citizenName: string;
  citizenPhone?: string;
  location: LocationInfo;
  images: ComplaintImage[];
  task?: CollectionTask;
  feedback?: Feedback;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface CollectionTask {
  id: number;
  complaintId: number;
  ticketNumber: string;
  complaintTitle: string;
  workerId: number;
  workerName: string;
  workerPhone?: string;
  employeeCode: string;
  status: 'ASSIGNED' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED';
  workerRemarks?: string;
  assignedAt: string;
  acceptedAt?: string;
  startedAt?: string;
  completedAt?: string;
  history: {
    id: number;
    previousStatus?: string;
    newStatus: string;
    changedByName: string;
    notes?: string;
    changedAt: string;
  }[];
}
