import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ClipboardList, Loader, CheckCircle, AlertTriangle } from 'lucide-react'
import { officerApi } from '@/api/officerApi'
import { Complaint, ComplaintStatus } from '@/types'
import PageWrapper from '@/components/layout/PageWrapper'
import ComplaintCard from '@/components/complaint/ComplaintCard'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import { SkeletonCard } from '@/components/ui/Spinner'
import { useToast } from '@/hooks/useToast'
import clsx from 'clsx'

const OfficerPanel = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [selected, setSelected] = useState<Complaint | null>(null)
  const [resolution, setResolution] = useState('')
  const [updating, setUpdating] = useState(false)
  const [newStatus, setNewStatus] = useState<ComplaintStatus>(ComplaintStatus.IN_PROGRESS)
  const { show } = useToast()

  const stats = {
    assigned: complaints.length,
    inProgress: complaints.filter((c) => c.status === ComplaintStatus.IN_PROGRESS).length,
    resolvedToday: complaints.filter((c) => {
      if (c.status !== ComplaintStatus.RESOLVED) return false
      const updated = new Date(c.updatedAt)
      const today = new Date()
      return updated.toDateString() === today.toDateString()
    }).length,
  }

  useEffect(() => {
    const load = async () => {
      setIsLoading(true)
      try {
        const res = await officerApi.getAssigned()
        // Sort by priority: critical first
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
        const sorted = [...(res.complaints || [])].sort(
          (a, b) => (priorityOrder[a.priority] ?? 4) - (priorityOrder[b.priority] ?? 4)
        )
        setComplaints(sorted)
      } catch (err) {
        show(err instanceof Error ? err.message : 'Failed to load complaints', 'error')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [show])

  const openModal = (c: Complaint, status: ComplaintStatus) => {
    setSelected(c)
    setNewStatus(status)
    setResolution('')
    setModalOpen(true)
  }

  const handleUpdate = async () => {
    if (!selected) return
    setUpdating(true)
    try {
      const updated = await officerApi.updateStatus(selected._id, {
        status: newStatus,
        resolution: resolution || undefined,
      })
      setComplaints((cs) => cs.map((c) => (c._id === updated._id ? updated : c)))
      show('Status updated successfully', 'success')
      setModalOpen(false)
    } catch (err) {
      show(err instanceof Error ? err.message : 'Failed to update', 'error')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <PageWrapper>
      <div className="mb-7">
        <h1 className="text-2xl font-bold font-display text-text-primary">Officer Panel</h1>
        <p className="text-sm text-text-muted font-body mt-0.5">Manage and resolve assigned complaints</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Assigned', value: stats.assigned, icon: <ClipboardList size={16} />, color: 'text-primary bg-primary/10' },
          { label: 'In Progress', value: stats.inProgress, icon: <Loader size={16} className="animate-spin" />, color: 'text-accent bg-accent/10' },
          { label: 'Resolved Today', value: stats.resolvedToday, icon: <CheckCircle size={16} />, color: 'text-success bg-success/10' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass p-4 rounded-2xl"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={clsx('w-7 h-7 rounded-lg flex items-center justify-center', s.color)}>
                {s.icon}
              </div>
              <span className="text-xs text-text-muted font-body">{s.label}</span>
            </div>
            <p className="text-2xl font-bold font-display text-text-primary">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Complaint queue */}
      <h2 className="text-sm font-semibold font-display text-text-muted mb-3 uppercase tracking-wide">
        Queue (Priority Order)
      </h2>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : complaints.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-4 mx-auto">
            <CheckCircle size={26} className="text-success" />
          </div>
          <h3 className="text-base font-semibold font-display text-text-primary mb-1">All clear!</h3>
          <p className="text-sm text-text-muted font-body">No complaints assigned to you right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map((c, i) => (
            <div key={c._id} className="relative">
              <ComplaintCard
                complaint={c}
                href={`/officer/complaints/${c._id}`}
                delay={i * 0.05}
              />
              {/* Quick action overlay */}
              <div className="absolute top-4 right-4 flex gap-2">
                {c.status === ComplaintStatus.ASSIGNED && (
                  <button
                    onClick={(e) => { e.stopPropagation(); openModal(c, ComplaintStatus.IN_PROGRESS) }}
                    className="glass px-2.5 py-1 rounded-lg text-xs font-medium font-body text-accent border border-accent/25 hover:bg-accent/10 transition-colors flex items-center gap-1"
                  >
                    <Loader size={10} />
                    Start
                  </button>
                )}
                {c.status !== ComplaintStatus.RESOLVED && (
                  <button
                    onClick={(e) => { e.stopPropagation(); openModal(c, ComplaintStatus.RESOLVED) }}
                    className="glass px-2.5 py-1 rounded-lg text-xs font-medium font-body text-success border border-success/25 hover:bg-success/10 transition-colors flex items-center gap-1"
                  >
                    <CheckCircle size={10} />
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Update modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={newStatus === ComplaintStatus.RESOLVED ? 'Mark as Resolved' : 'Mark In Progress'}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 bg-white/[0.03] rounded-xl p-3 border border-white/[0.06]">
            <AlertTriangle size={16} className="text-warning shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium font-display text-text-primary">{selected?.title}</p>
              <p className="text-xs text-text-muted font-body mt-0.5">
                Updating status to:{' '}
                <span className={clsx('font-semibold', newStatus === ComplaintStatus.RESOLVED ? 'text-success' : 'text-accent')}>
                  {newStatus === ComplaintStatus.RESOLVED ? 'Resolved' : 'In Progress'}
                </span>
              </p>
            </div>
          </div>

          <Textarea
            label={newStatus === ComplaintStatus.RESOLVED ? 'Resolution Note (required)' : 'Update Note (optional)'}
            placeholder={newStatus === ComplaintStatus.RESOLVED ? 'Describe how the issue was resolved...' : 'Any notes about the progress...'}
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            rows={4}
          />

          <div className="flex gap-3 pt-1">
            <Button variant="ghost" fullWidth onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button
              fullWidth
              variant={newStatus === ComplaintStatus.RESOLVED ? 'success' : 'primary'}
              loading={updating}
              onClick={handleUpdate}
            >
              Confirm Update
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  )
}

export default OfficerPanel
