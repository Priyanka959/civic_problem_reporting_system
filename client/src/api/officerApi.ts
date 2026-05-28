import api from './axios'
import { Complaint, ComplaintStatus, PaginatedResponse } from '@/types'

export interface UpdateStatusData {
  status: ComplaintStatus
  resolution?: string
}

export const officerApi = {
  getAssigned: async (): Promise<PaginatedResponse<Complaint>> => {
    const response = await api.get<PaginatedResponse<Complaint>>('/api/officer/complaints')
    return response.data
  },

  updateLocation: async (coordinates: [number, number]): Promise<void> => {
    const response = await api.post('/api/officer/location', { coordinates })
    return response.data
  },

  getById: async (id: string): Promise<Complaint> => {
    const response = await api.get<any>(`/api/officer/complaints/${id}`)
    return response.data.complaint || response.data
  },

  updateStatus: async (id: string, data: UpdateStatusData): Promise<Complaint> => {
    const response = await api.put<any>(`/api/officer/complaints/${id}/status`, data)
    return response.data.complaint || response.data
  },
}
