import { create } from 'zustand'
import { Complaint, ComplaintFilters, ComplaintStatus, Category, Priority } from '@/types'

interface ComplaintState {
  complaints: Complaint[]
  selectedComplaint: Complaint | null
  isLoading: boolean
  filters: ComplaintFilters
  setComplaints: (complaints: Complaint[]) => void
  addComplaint: (complaint: Complaint) => void
  updateComplaint: (id: string, updates: Partial<Complaint>) => void
  setSelectedComplaint: (complaint: Complaint | null) => void
  setLoading: (loading: boolean) => void
  setFilters: (filters: Partial<ComplaintFilters>) => void
  resetFilters: () => void
}

const defaultFilters: ComplaintFilters = {
  status: '' as ComplaintStatus | '',
  category: '' as Category | '',
  priority: '' as Priority | '',
  search: '',
  page: 1,
  limit: 10,
}

export const useComplaintStore = create<ComplaintState>((set) => ({
  complaints: [],
  selectedComplaint: null,
  isLoading: false,
  filters: defaultFilters,
  setComplaints: (complaints) => set({ complaints }),
  addComplaint: (complaint) =>
    set((state) => ({ complaints: [complaint, ...state.complaints] })),
  updateComplaint: (id, updates) =>
    set((state) => ({
      complaints: state.complaints.map((c) =>
        c._id === id ? { ...c, ...updates } : c
      ),
      selectedComplaint:
        state.selectedComplaint?._id === id
          ? { ...state.selectedComplaint, ...updates }
          : state.selectedComplaint,
    })),
  setSelectedComplaint: (selectedComplaint) => set({ selectedComplaint }),
  setLoading: (isLoading) => set({ isLoading }),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters, page: 1 } })),
  resetFilters: () => set({ filters: defaultFilters }),
}))
