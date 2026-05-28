import api from './axios'
import { Complaint, ComplaintFilters, DashboardStats, HeatmapPoint, PaginatedResponse, User } from '@/types'

export interface AssignOfficerData {
  complaintId: string
  officerId: string
}

export const adminApi = {
  getDashboard: async (): Promise<DashboardStats> => {
    const response = await api.get<any>('/api/admin/dashboard')
    const d = response.data.dashboard
    const byCategory: Record<string, number> = {}
    if (d.categoryBreakdown) {
       d.categoryBreakdown.forEach((cb: any) => {
         byCategory[cb.category] = cb.count
       })
    }
    return {
      total: d.stats.total || 0,
      pending: d.stats.pending || 0,
      inProgress: d.stats.inProgress || 0,
      resolved: d.stats.resolved || 0,
      resolutionRate: parseFloat(d.stats.resolutionRate) || 0,
      byCategory,
      monthlyTrend: d.recentActivity || [], // using dummy for now since backend missing monthlyTrend
    }
  },

  getComplaints: async (params?: ComplaintFilters): Promise<PaginatedResponse<Complaint>> => {
    const response = await api.get<PaginatedResponse<Complaint>>('/api/admin/complaints', { params })
    return response.data
  },

  assignOfficer: async (data: AssignOfficerData): Promise<Complaint> => {
    const response = await api.post<any>('/api/admin/assign', data)
    return response.data.complaint || response.data
  },

  getHeatmap: async (): Promise<HeatmapPoint[]> => {
    const response = await api.get<any>('/api/admin/heatmap')
    if (response.data.geoJSON && response.data.geoJSON.features) {
      return response.data.geoJSON.features.map((f: any) => ({
        lng: f.geometry.coordinates[0],
        lat: f.geometry.coordinates[1],
        intensity: 1 // default intensity
      }))
    }
    return []
  },

  getOfficers: async (): Promise<User[]> => {
    const response = await api.get<any>('/api/admin/officers')
    return response.data.officers || []
  },
}
