import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, User } from 'lucide-react'
import { officerApi } from '@/api/officerApi'
import { Complaint, ComplaintStatus } from '@/types'
import PageWrapper from '@/components/layout/PageWrapper'
import Badge from '@/components/ui/Badge'
import ComplaintStatusTimeline from '@/components/complaint/ComplaintStatus'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import { SkeletonCard } from '@/components/ui/Spinner'
import { useToast } from '@/hooks/useToast'
import { formatDateTime } from '@/utils/formatters'

const OfficerComplaintDetail = () => {
  const { id } = useParams<{ id: string }>()
  const [complaint, setComplaint] = useState<Complaint | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [newStatus, setNewStatus] = useState<ComplaintStatus>(ComplaintStatus.RESOLVED)
  const [resolution, setResolution] = useState('')
  const [updating, setUpdating] = useState(false)
  const { show } = useToast()

  useEffect(() => {
    if (!id) return
    const load = async () => {
      setIsLoading(true)
      try {
        const data = await officerApi.getById(id)
        setComplaint(data)
      } catch (err) {
        show(err instanceof Error ? err.message : 'Failed to load', 'error')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [id, show])

  const openUpdate = (status: ComplaintStatus) => {
    setNewStatus(status)
    setResolution('')
    setModalOpen(true)
  }

  const handleUpdate = async () => {
    if (!complaint) return
    setUpdating(true)
    try {
      const updated = await officerApi.updateStatus(complaint._id, { status: newStatus, resolution: resolution || undefined })
      setComplaint(updated)
      show('Status updated!', 'success')
      setModalOpen(false)
    } catch (err) {
      show(err instanceof Error ? err.message : 'Update failed', 'error')
    } finally {
      setUpdating(false)
    }
  }

  if (isLoading) return <PageWrapper><div className="max-w-2xl mx-auto space-y-4"><SkeletonCard /><SkeletonCard /></div></PageWrapper>
  if (!complaint) return <PageWrapper><div className="text-center py-20 text-text-muted font-body">Not found</div></PageWrapper>

  return (
    <PageWrapper>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/officer" className="w-8 h-8 rounded-xl glass flex items-center justify-center text-text-muted hover:text-text-primary transition-colors border border-white/[0.08]">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-lg font-bold font-display text-text-primary">{complaint.title}</h1>
            <p className="text-xs text-text-muted font-body">{formatDateTime(complaint.createdAt)}</p>
          </div>
        </div>

        <div className="space-y-4">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass p-5 rounded-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge type="status" value={complaint.status} />
              <Badge type="priority" value={complaint.priority} />
              <Badge type="category" value={complaint.category} />
            </div>
            <p className="text-sm text-text-primary font-body leading-relaxed">{complaint.description}</p>
          </motion.div>

          {complaint.imageUrl && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl overflow-hidden">
              <img src={complaint.imageUrl} alt="Complaint" className="w-full max-h-64 object-cover" />
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="glass p-4 rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-semibold font-display">
              {(complaint.citizen?.name || complaint.citizenId?.name || 'C').charAt(0)}
            </div>
            <div>
              <p className="text-xs text-text-muted font-body">Reported by</p>
              <p className="text-sm font-semibold font-display text-text-primary">{complaint.citizen?.name || complaint.citizenId?.name || 'Citizen'}</p>
            </div>
            <User size={15} className="text-text-muted ml-auto" />
          </motion.div>

          {complaint.location?.address && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass p-4 rounded-2xl flex items-start gap-3">
              <MapPin size={16} className="text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-text-muted font-body mb-0.5">Location</p>
                <p className="text-sm text-text-primary font-body">{complaint.location.address}</p>
              </div>
            </motion.div>
          )}

          {/* Actions */}
          {complaint.status !== ComplaintStatus.RESOLVED && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="flex gap-3">
              {complaint.status === ComplaintStatus.ASSIGNED && (
                <Button variant="outline" fullWidth onClick={() => openUpdate(ComplaintStatus.IN_PROGRESS)}>
                  Mark In Progress
                </Button>
              )}
              <Button variant="success" fullWidth onClick={() => openUpdate(ComplaintStatus.RESOLVED)}>
                Mark Resolved
              </Button>
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="glass p-5 rounded-2xl">
            <h3 className="text-sm font-semibold font-display text-text-primary mb-4">Timeline</h3>
            <ComplaintStatusTimeline currentStatus={complaint.status} createdAt={complaint.createdAt} updatedAt={complaint.updatedAt} resolution={complaint.resolution} />
          </motion.div>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Update Status">
        <div className="space-y-4">
          <Textarea
            label={newStatus === ComplaintStatus.RESOLVED ? 'Resolution Note' : 'Update Note'}
            placeholder="Add a note..."
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            rows={4}
          />
          <div className="flex gap-3">
            <Button variant="ghost" fullWidth onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button fullWidth variant={newStatus === ComplaintStatus.RESOLVED ? 'success' : 'primary'} loading={updating} onClick={handleUpdate}>
              Confirm
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  )
}

export default OfficerComplaintDetail
