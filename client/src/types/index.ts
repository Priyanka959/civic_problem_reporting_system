export enum Role {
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

export enum Category {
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

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface User {
  _id: string
  name: string
  email: string
  role: Role
  phone?: string
  lastLocation?: {
    type: 'Point';
    coordinates: [number, number];
  };
  createdAt: string
}

export interface Location {
  type: 'Point'
  coordinates: [number, number]
  address: string
}

export interface Complaint {
  _id: string
  title: string
  description: string
  imageUrl?: string
  location: Location
  category: Category
  priority: Priority
  status: ComplaintStatus
  isEmergency?: boolean
  lastEscalatedAt?: string
  citizenId?: User
  citizen?: User
  officerId?: User
  assignment?: { officer: User }
  resolution?: string
  createdAt: string
  updatedAt: string
}

export interface AIPrediction {
  category: Category
  priority: Priority
  confidence: number
  reasoning: string
}

export interface DashboardStats {
  total: number
  pending: number
  inProgress: number
  resolved: number
  resolutionRate: number
  byCategory: Record<string, number>
  monthlyTrend: Array<{ month: string; count: number }>
}

export interface PaginatedResponse<T> {
  success: boolean
  count: number
  total: number
  page: number
  pages: number
  complaints: T[]
}

export interface AuthResponse {
  token: string
  user: User
}

export interface ComplaintFilters {
  status?: ComplaintStatus | ''
  category?: Category | ''
  priority?: Priority | ''
  search?: string
  page?: number
  limit?: number
}

export interface StatusUpdate {
  complaintId: string
  status: ComplaintStatus
  resolution?: string
  updatedAt: string
}

export interface OfficerStats {
  assigned: number
  inProgress: number
  resolvedToday: number
}

export interface HeatmapPoint {
  lat: number
  lng: number
  intensity: number
}
