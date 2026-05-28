import api from './axios'
import { Complaint, ComplaintFilters, PaginatedResponse, AIPrediction } from '@/types'

export interface CreateComplaintResponse {
  success?: boolean
  message?: string
  complaint: Complaint
  aiPrediction?: AIPrediction
}

export interface EmergencyPayload {
  title?: string;
  description?: string;
  category?: string;
  location: {
    coordinates: [number, number];
    address?: string;
  };
}

export const complaintApi = {
  reportEmergency: async (payload: EmergencyPayload): Promise<CreateComplaintResponse> => {
    const response = await api.post<CreateComplaintResponse>('/api/complaints/emergency', payload)
    return response.data
  },

  create: async (formData: FormData): Promise<CreateComplaintResponse> => {
    const response = await api.post<CreateComplaintResponse>('/api/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  getAll: async (params?: ComplaintFilters): Promise<PaginatedResponse<Complaint>> => {
    const response = await api.get<PaginatedResponse<Complaint>>('/api/complaints', { params })
    return response.data
  },

  getById: async (id: string): Promise<Complaint> => {
    const response = await api.get<Complaint>(`/api/complaints/${id}`)
    return response.data
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/api/complaints/${id}`)
  },
}
