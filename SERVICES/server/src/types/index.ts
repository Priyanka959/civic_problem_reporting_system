// ─── Enums ────────────────────────────────────────────────────────────────────

export enum UserRole {
  CITIZEN = 'citizen',
  OFFICER = 'officer',
  ADMIN = 'admin',
}

export enum ComplaintStatus {
  PENDING = 'Pending',
  ASSIGNED = 'Assigned',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
  REJECTED = 'Rejected',
}

export enum ComplaintCategory {
  ROAD = 'Road',
  WATER = 'Water',
  ELECTRICITY = 'Electricity',
  SANITATION = 'Sanitation',
  NOISE = 'Noise',
  ILLEGAL_CONSTRUCTION = 'Illegal Construction',
  STRAY_ANIMALS = 'Stray Animals',
  PARKS = 'Parks',
  OTHER = 'Other',
}

export enum ComplaintPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
  lastLocation?: {
    type: 'Point';
    coordinates: [number, number];
  };
  createdAt: Date;
  updatedAt: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
}

export interface IComplaint {
  _id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  aiCategory?: ComplaintCategory;
  aiConfidence?: number;
  aiReasoning?: string;
  status: ComplaintStatus;
  isEmergency?: boolean;
  lastEscalatedAt?: Date;
  images: string[];
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
    address?: string;
  };
  citizen: string | IUser;
  statusHistory: IStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IStatusHistory {
  status: ComplaintStatus;
  note?: string;
  updatedBy: string | IUser;
  updatedAt: Date;
}

export interface IAssignment {
  _id: string;
  complaint: string | IComplaint;
  officer: string | IUser;
  assignedBy: string | IUser;
  assignedAt: Date;
  note?: string;
}

export interface IPaginationQuery {
  page?: string;
  limit?: string;
  sort?: string;
}

export interface IComplaintFilters extends IPaginationQuery {
  status?: ComplaintStatus;
  category?: ComplaintCategory;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface IDashboardStats {
  total: number;
  pending: number;
  assigned: number;
  inProgress: number;
  resolved: number;
  rejected: number;
  resolutionRate: string;
}

export interface IAIPrediction {
  category: ComplaintCategory;
  priority: ComplaintPriority;
  confidence: number;
  reasoning: string;
}

export interface JwtPayload {
  id: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}
