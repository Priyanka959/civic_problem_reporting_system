import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Construction, Droplets, Zap, Trash2, AlertCircle,
  MapPin, Clock, ChevronRight
} from 'lucide-react'
import clsx from 'clsx'
import { Complaint, Category, Priority } from '@/types'
import Badge from '@/components/ui/Badge'
import { formatTimeAgo, truncate } from '@/utils/formatters'

interface ComplaintCardProps {
  complaint: Complaint
  href: string
  delay?: number
  showOfficer?: boolean
}

const categoryIcons: Record<Category, React.ReactNode> = {
  [Category.ROAD]: <Construction size={16} />,
  [Category.WATER]: <Droplets size={16} />,
  [Category.ELECTRICITY]: <Zap size={16} />,
  [Category.SANITATION]: <Trash2 size={16} />,
  [Category.NOISE]: <AlertCircle size={16} />,
  [Category.ILLEGAL_CONSTRUCTION]: <Construction size={16} />,
  [Category.STRAY_ANIMALS]: <AlertCircle size={16} />,
  [Category.PARKS]: <AlertCircle size={16} />,
  [Category.OTHER]: <AlertCircle size={16} />,
}

const categoryColors: Record<Category, string> = {
  [Category.ROAD]: 'text-warning bg-warning/10',
  [Category.WATER]: 'text-primary bg-primary/10',
  [Category.ELECTRICITY]: 'text-yellow-400 bg-yellow-400/10',
  [Category.SANITATION]: 'text-success bg-success/10',
  [Category.NOISE]: 'text-danger bg-danger/10',
  [Category.ILLEGAL_CONSTRUCTION]: 'text-orange-500 bg-orange-500/10',
  [Category.STRAY_ANIMALS]: 'text-text-muted bg-text-muted/10',
  [Category.PARKS]: 'text-teal-500 bg-teal-500/10',
  [Category.OTHER]: 'text-secondary bg-secondary/10',
}

const priorityBorderColors: Record<Priority, string> = {
  [Priority.CRITICAL]: 'border-l-danger shadow-[inset_4px_0_0_#EF4444]',
  [Priority.HIGH]: 'border-l-orange-500 shadow-[inset_4px_0_0_#F97316]',
  [Priority.MEDIUM]: 'border-l-primary shadow-[inset_4px_0_0_#3B82F6]',
  [Priority.LOW]: 'border-l-text-muted shadow-[inset_4px_0_0_#64748B]',
}

const ComplaintCard = ({ complaint, href, delay = 0, showOfficer = false }: ComplaintCardProps) => {
  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, delay, ease: 'easeOut' }}
      whileHover={{ y: -2, scale: 1.005 }}
      onClick={() => navigate(href)}
      className={clsx(
        'glass rounded-2xl p-5 cursor-pointer',
        'border-l-4 transition-all duration-300',
        'hover:bg-white/[0.07] hover:border-white/[0.12]',
        priorityBorderColors[complaint.priority] || priorityBorderColors[Priority.LOW]
      )}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Title + meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className={clsx('w-6 h-6 rounded-lg flex items-center justify-center shrink-0', categoryColors[complaint.category])}>
              {categoryIcons[complaint.category]}
            </span>
            <h3 className="text-sm font-semibold font-display text-text-primary truncate">
              {complaint.title}
            </h3>
          </div>

          <p className="text-xs text-text-muted font-body mb-3 line-clamp-2">
            {truncate(complaint.description, 100)}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <Badge type="status" value={complaint.status} animated={false} />
            <Badge type="priority" value={complaint.priority} animated={false} />
            {showOfficer && (complaint.officerId || complaint.assignment?.officer) && (
              <span className="text-xs text-text-muted font-body">
                → {complaint.officerId?.name || complaint.assignment?.officer?.name}
              </span>
            )}
          </div>
        </div>

        {/* Right side */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <ChevronRight size={16} className="text-text-muted" />
          <div className="flex items-center gap-1 text-xs text-text-muted font-body mt-auto">
            <Clock size={11} />
            {formatTimeAgo(complaint.createdAt)}
          </div>
        </div>
      </div>

      {complaint.location?.address && (
        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-white/[0.06] text-xs text-text-muted font-body">
          <MapPin size={11} className="shrink-0" />
          <span className="truncate">{complaint.location.address}</span>
        </div>
      )}
    </motion.div>
  )
}

export default ComplaintCard
