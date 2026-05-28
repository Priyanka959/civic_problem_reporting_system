import { useEffect, useCallback } from 'react'
import { useComplaintStore } from '@/store/complaintStore'
import { complaintApi } from '@/api/complaintApi'
import { useToast } from './useToast'
import { ComplaintFilters } from '@/types'

export const useComplaints = (autoFetch: boolean = true) => {
  const complaints = useComplaintStore((s) => s.complaints)
  const isLoading = useComplaintStore((s) => s.isLoading)
  const filters = useComplaintStore((s) => s.filters)
  const setComplaints = useComplaintStore((s) => s.setComplaints)
  const setLoading = useComplaintStore((s) => s.setLoading)
  const setFilters = useComplaintStore((s) => s.setFilters)
  const resetFilters = useComplaintStore((s) => s.resetFilters)
  const { show } = useToast()

  const fetchComplaints = useCallback(async (overrideFilters?: ComplaintFilters) => {
    setLoading(true)
    try {
      const params = overrideFilters ?? filters
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== '' && v !== undefined)
      ) as ComplaintFilters
      const res = await complaintApi.getAll(cleanParams)
      setComplaints(res.complaints || [])
      return res
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load complaints'
      show(msg, 'error')
      return null
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  useEffect(() => {
    if (autoFetch) {
      fetchComplaints()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFetch])

  const reportEmergency = async (payload: { title?: string; description?: string; category?: string; location: { coordinates: [number, number]; address?: string } }) => {
    setLoading(true)
    try {
      const response = await complaintApi.reportEmergency(payload)
      show('Emergency reported successfully! Officers have been alerted.', 'success')
      return response.complaint
    } catch (error: any) {
      show(error?.response?.data?.message || 'Emergency dispatch failed, please call 911 directly', 'error')
      throw error
    } finally {
      setLoading(false)
    }
  }

  return {
    complaints,
    isLoading,
    filters,
    setFilters,
    resetFilters,
    reportEmergency,
    refetch: fetchComplaints,
  }
}
