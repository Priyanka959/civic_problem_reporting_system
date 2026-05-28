import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, User, Calendar, Wifi, WifiOff, ExternalLink } from 'lucide-react'
import { complaintApi } from '@/api/complaintApi'
import { useSocket } from '@/hooks/useSocket'
import { useComplaintStore } from '@/store/complaintStore'
import { useToast } from '@/hooks/useToast'
import { Complaint } from '@/types'
import PageWrapper from '@/components/layout/PageWrapper'
import Badge from '@/components/ui/Badge'
import ComplaintStatusTimeline from '@/components/complaint/ComplaintStatus'
import { SkeletonCard } from '@/components/ui/Spinner'
import { formatDateTime } from '@/utils/formatters'
import clsx from 'clsx'

const ComplaintDetail = () => {
  const { id } = useParams<{ id: string }>()
  const [complaint, setComplaint] = useState<Complaint | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const { updateComplaint } = useComplaintStore()
  const { show } = useToast()
  const { isConnected, joinRoom, leaveRoom, onStatusUpdate } = useSocket()

  useEffect(() => {
    if (!id) return
    const load = async () => {
      setIsLoading(true)
      try {
        const data = await complaintApi.getById(id)
        setComplaint(data)
      } catch (err) {
        show(err instanceof Error ? err.message : 'Failed to load complaint', 'error')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [id, show])

  useEffect(() => {
    if (!id || !complaint) return
    joinRoom(id)
    const cleanup = onStatusUpdate((update) => {
      if (update.complaintId === id) {
        setComplaint((c) => c ? { ...c, status: update.status, updatedAt: update.updatedAt, resolution: update.resolution ?? c.resolution } : c)
        updateComplaint(id, { status: update.status, updatedAt: update.updatedAt })
        show('Complaint status updated!', 'info')
      }
    })
    return () => {
      leaveRoom(id)
      cleanup()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, complaint])

  if (isLoading) {
    return (
      <PageWrapper>
        <div className="max-w-2xl mx-auto space-y-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </PageWrapper>
    )
  }

  if (!complaint) {
    return (
      <PageWrapper>
        <div className="text-center py-20">
          <p className="text-text-muted font-body">Complaint not found</p>
          <Link to="/citizen" className="text-primary text-sm mt-2 inline-block">← Back to dashboard</Link>
        </div>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/citizen" className="w-8 h-8 rounded-xl glass flex items-center justify-center text-text-muted hover:text-text-primary transition-colors border border-white/[0.08]">
            <ArrowLeft size={16} />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold font-display text-text-primary truncate">{complaint.title}</h1>
            <p className="text-xs text-text-muted font-body">{formatDateTime(complaint.createdAt)}</p>
          </div>
          {/* WebSocket indicator */}
          <div className={clsx('flex items-center gap-1.5 text-xs font-body px-2.5 py-1 rounded-full border', isConnected ? 'text-success bg-success/10 border-success/20' : 'text-text-muted bg-white/5 border-white/[0.08]')}>
            {isConnected ? <Wifi size={11} /> : <WifiOff size={11} />}
            {isConnected ? 'Live' : 'Offline'}
          </div>
        </div>

        <div className="space-y-4">
          {/* Status & Badges */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass p-5 rounded-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge type="status" value={complaint.status} />
              <Badge type="priority" value={complaint.priority} />
              <Badge type="category" value={complaint.category} />
            </div>
            <p className="text-sm text-text-primary font-body leading-relaxed">{complaint.description}</p>
          </motion.div>

          {/* Image */}
          {complaint.imageUrl && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass rounded-2xl overflow-hidden cursor-pointer"
              onClick={() => setLightboxOpen(true)}
            >
              <img src={complaint.imageUrl} alt="Complaint" className="w-full max-h-64 object-cover" />
              <div className="px-4 py-2 flex items-center gap-1.5 text-xs text-text-muted font-body">
                <ExternalLink size={11} />
                Click to view full size
              </div>
            </motion.div>
          )}

          {/* Assigned officer */}
          {complaint.officerId && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="glass p-4 rounded-2xl flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-white text-sm font-semibold font-display">
                {complaint.officerId.name.charAt(0)}
              </div>
              <div>
                <p className="text-xs text-text-muted font-body">Assigned Officer</p>
                <p className="text-sm font-semibold font-display text-text-primary">{complaint.officerId.name}</p>
              </div>
              <div className="ml-auto">
                <User size={16} className="text-text-muted" />
              </div>
            </motion.div>
          )}

          {/* Location */}
          {complaint.location?.address && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass p-4 rounded-2xl flex items-start gap-3"
            >
              <MapPin size={16} className="text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-text-muted font-body mb-0.5">Location</p>
                <p className="text-sm text-text-primary font-body">{complaint.location.address}</p>
                {complaint.location.coordinates && (
                  <p className="text-xs text-text-muted font-body mt-0.5">
                    {complaint.location.coordinates[1].toFixed(5)}°N, {complaint.location.coordinates[0].toFixed(5)}°E
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {/* Resolution note */}
          {complaint.resolution && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
              className="glass p-4 rounded-2xl border border-success/20 bg-success/5"
            >
              <p className="text-xs text-success font-body mb-1 font-medium">Resolution Note</p>
              <p className="text-sm text-text-primary font-body">{complaint.resolution}</p>
            </motion.div>
          )}

          {/* Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass p-5 rounded-2xl"
          >
            <div className="flex items-center gap-2 mb-5">
              <Calendar size={15} className="text-text-muted" />
              <h3 className="text-sm font-semibold font-display text-text-primary">Status Timeline</h3>
            </div>
            <ComplaintStatusTimeline
              currentStatus={complaint.status}
              createdAt={complaint.createdAt}
              updatedAt={complaint.updatedAt}
              resolution={complaint.resolution}
            />
          </motion.div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && complaint.imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setLightboxOpen(false)}
        >
          <img src={complaint.imageUrl} alt="Full size" className="max-w-full max-h-full rounded-2xl object-contain" />
        </div>
      )}
    </PageWrapper>
  )
}

export default ComplaintDetail
