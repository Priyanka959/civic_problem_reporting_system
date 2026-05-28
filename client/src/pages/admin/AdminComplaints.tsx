import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, UserPlus, Trash2 } from 'lucide-react'
import { adminApi } from '@/api/adminApi'
import { Complaint, User, ComplaintFilters } from '@/types'
import PageWrapper from '@/components/layout/PageWrapper'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import ComplaintFiltersComponent from '@/components/complaint/ComplaintFilters'
import { SkeletonTable } from '@/components/ui/Spinner'
import { useToast } from '@/hooks/useToast'
import { formatDate, truncate } from '@/utils/formatters'
import clsx from 'clsx'

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [officers, setOfficers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState<ComplaintFilters>({ page: 1, limit: 10 })
  const [assignModal, setAssignModal] = useState<{ open: boolean; complaint: Complaint | null }>({ open: false, complaint: null })
  const [selectedOfficer, setSelectedOfficer] = useState('')
  const [assigning, setAssigning] = useState(false)
  const { show } = useToast()

  const load = useCallback(async () => {
    setIsLoading(true)
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined)
      ) as ComplaintFilters
      const res = await adminApi.getComplaints(cleanParams)
      setComplaints(res.complaints || [])
      setTotalPages(res.pages || 1)
    } catch (err) {
      show(err instanceof Error ? err.message : 'Failed to load', 'error')
    } finally {
      setIsLoading(false)
    }
  }, [filters, show])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    adminApi.getOfficers().then(setOfficers).catch(() => {})
  }, [])

  const handleAssign = async () => {
    if (!assignModal.complaint || !selectedOfficer) return
    setAssigning(true)
    try {
      await adminApi.assignOfficer({ complaintId: assignModal.complaint._id, officerId: selectedOfficer })
      show('Officer assigned!', 'success')
      setAssignModal({ open: false, complaint: null })
      load()
    } catch (err) {
      show(err instanceof Error ? err.message : 'Failed to assign', 'error')
    } finally {
      setAssigning(false)
    }
  }

  const currentPage = filters.page ?? 1

  return (
    <PageWrapper>
      <div className="mb-7">
        <h1 className="text-2xl font-bold font-display text-text-primary">All Complaints</h1>
        <p className="text-sm text-text-muted font-body mt-0.5">Manage, filter, and assign complaints</p>
      </div>

      {/* Filters */}
      <div className="glass p-4 rounded-2xl mb-5 border border-white/[0.06]">
        <ComplaintFiltersComponent
          filters={filters}
          onChange={(f) => setFilters((prev) => ({ ...prev, ...f, page: 1 }))}
          onReset={() => setFilters({ page: 1, limit: 10 })}
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <SkeletonTable />
      ) : complaints.length === 0 ? (
        <div className="text-center py-16 glass rounded-2xl">
          <p className="text-text-muted font-body">No complaints found</p>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden border border-white/[0.06]">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['Title', 'Category', 'Priority', 'Status', 'Citizen', 'Officer', 'Date', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold font-display text-text-muted uppercase tracking-wide px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, i) => (
                  <motion.tr
                    key={c._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={clsx('border-b border-white/[0.04] last:border-0 hover:bg-white/[0.03] transition-colors')}
                  >
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium font-body text-text-primary">{truncate(c.title, 40)}</span>
                    </td>
                    <td className="px-4 py-3"><Badge type="category" value={c.category} animated={false} /></td>
                    <td className="px-4 py-3"><Badge type="priority" value={c.priority} animated={false} /></td>
                    <td className="px-4 py-3"><Badge type="status" value={c.status} animated={false} /></td>
                    <td className="px-4 py-3 text-sm text-text-muted font-body">{(c.citizen?.name || c.citizenId?.name || 'Citizen')}</td>
                    <td className="px-4 py-3 text-sm text-text-muted font-body">
                      {(c.assignment?.officer?.name || c.officerId?.name) ?? <span className="text-text-muted/50">Unassigned</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-text-muted font-body whitespace-nowrap">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setAssignModal({ open: true, complaint: c }); setSelectedOfficer(c.assignment?.officer?._id || c.officerId?._id || '') }}
                          className="p-1.5 rounded-lg hover:bg-primary/10 text-text-muted hover:text-primary transition-colors"
                          title="Assign Officer"
                        >
                          <UserPlus size={15} />
                        </button>
                        <button
                          className="p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.06]">
            <p className="text-xs text-text-muted font-body">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, (f.page ?? 1) - 1) }))}
                disabled={currentPage === 1}
                className="w-8 h-8 rounded-lg glass flex items-center justify-center text-text-muted hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={15} />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setFilters((f) => ({ ...f, page: p }))}
                  className={clsx(
                    'w-8 h-8 rounded-lg text-xs font-medium font-body transition-colors',
                    currentPage === p ? 'bg-primary text-white' : 'glass text-text-muted hover:text-text-primary'
                  )}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setFilters((f) => ({ ...f, page: Math.min(totalPages, (f.page ?? 1) + 1) }))}
                disabled={currentPage === totalPages}
                className="w-8 h-8 rounded-lg glass flex items-center justify-center text-text-muted hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign modal */}
      <Modal isOpen={assignModal.open} onClose={() => setAssignModal({ open: false, complaint: null })} title="Assign Officer">
        <div className="space-y-4">
          <p className="text-sm text-text-muted font-body">
            Assigning officer to: <span className="text-text-primary font-medium">{assignModal.complaint?.title}</span>
          </p>
          <div className="relative">
            <select
              value={selectedOfficer}
              onChange={(e) => setSelectedOfficer(e.target.value)}
              className="w-full h-10 bg-white/5 border border-white/[0.08] rounded-xl px-3 pr-8 text-sm font-body text-text-primary outline-none focus:border-primary/50 appearance-none"
            >
              <option value="" className="bg-surface">Select an officer…</option>
              {officers.map((o) => (
                <option key={o._id} value={o._id} className="bg-surface">{o.name} — {o.email}</option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">▾</span>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" fullWidth onClick={() => setAssignModal({ open: false, complaint: null })}>Cancel</Button>
            <Button fullWidth loading={assigning} onClick={handleAssign} disabled={!selectedOfficer}>
              Assign
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  )
}

export default AdminComplaints
