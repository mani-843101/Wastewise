export type Role = 'ADMIN' | 'CITIZEN' | 'WORKER';

export interface UserSummary {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: Role;
  active: boolean;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  user: UserSummary;
}

export interface WorkerProfile {
  workerProfileId: number;
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  employeeCode: string;
  serviceArea: string;
  currentLat?: number;
  currentLng?: number;
  availability: 'AVAILABLE' | 'BUSY' | 'OFF_DUTY';
  activeTaskCount: number;
  completedTaskCount: number;
  active: boolean;
}

export interface WorkerRecommendation {
  workerProfileId: number;
  fullName: string;
  employeeCode: string;
  serviceArea: string;
  availability: 'AVAILABLE' | 'BUSY' | 'OFF_DUTY';
  activeTaskCount: number;
  distanceKm: number;
  serviceAreaMatch: boolean;
  recommendationScore: number;
}
