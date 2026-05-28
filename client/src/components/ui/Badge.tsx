import { motion } from 'framer-motion'
import clsx from 'clsx'
import { ComplaintStatus, Priority, Category } from '@/types'
import { formatStatus, formatPriority, formatCategory } from '@/utils/formatters'

interface BadgeProps {
  type: 'status' | 'priority' | 'category'
  value: ComplaintStatus | Priority | Category
  animated?: boolean
  size?: 'sm' | 'md'
}

const statusConfig: Record<ComplaintStatus, { className: string; dot: string }> = {
  [ComplaintStatus.PENDING]: {
    className: 'bg-orange-50 text-orange-500 border-orange-200',
    dot: 'bg-orange-400 animate-pulse',
  },
  [ComplaintStatus.ASSIGNED]: {
    className: 'bg-blue-50 text-blue-600 border-blue-200',
    dot: 'bg-blue-500',
  },
  [ComplaintStatus.IN_PROGRESS]: {
    className: 'bg-cyan-50 text-cyan-600 border-cyan-200',
    dot: 'bg-cyan-500 animate-spin-slow border-2 border-cyan-300 border-t-cyan-600 rounded-full',
  },
  [ComplaintStatus.RESOLVED]: {
    className: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  [ComplaintStatus.REJECTED]: {
    className: 'bg-red-50 text-red-500 border-red-200',
    dot: 'bg-red-500',
  },
}

const priorityConfig: Record<Priority, { className: string }> = {
  [Priority.CRITICAL]: { className: 'bg-red-50 text-red-500 border-red-200' },
  [Priority.HIGH]: { className: 'bg-orange-50 text-orange-500 border-orange-200' },
  [Priority.MEDIUM]: { className: 'bg-blue-50 text-blue-600 border-blue-200' },
  [Priority.LOW]: { className: 'bg-slate-50 text-slate-500 border-slate-200' },
}

const categoryConfig: Record<Category, { className: string }> = {
  [Category.ROAD]: { className: 'bg-orange-50 text-orange-500 border-orange-200' },
  [Category.WATER]: { className: 'bg-blue-50 text-blue-600 border-blue-200' },
  [Category.ELECTRICITY]: { className: 'bg-amber-50 text-amber-600 border-amber-200' },
  [Category.SANITATION]: { className: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  [Category.NOISE]: { className: 'bg-red-50 text-red-500 border-red-200' },
  [Category.ILLEGAL_CONSTRUCTION]: { className: 'bg-orange-50 text-orange-500 border-orange-200' },
  [Category.STRAY_ANIMALS]: { className: 'bg-slate-50 text-slate-500 border-slate-200' },
  [Category.PARKS]: { className: 'bg-teal-50 text-teal-600 border-teal-200' },
  [Category.OTHER]: { className: 'bg-purple-50 text-purple-600 border-purple-200' },
}

const Badge = ({ type, value, animated = true, size = 'sm' }: BadgeProps) => {
  const isStatus = type === 'status'
  const isPriority = type === 'priority'

  const config = isStatus
    ? statusConfig[value as ComplaintStatus] || { className: 'bg-text-muted/15 text-text-muted' }
    : isPriority
    ? priorityConfig[value as Priority] || { className: 'bg-text-muted/15 text-text-muted' }
    : categoryConfig[value as Category] || { className: 'bg-text-muted/15 text-text-muted' }

  const label = isStatus
    ? formatStatus(value as ComplaintStatus) || 'Unknown'
    : isPriority
    ? formatPriority(value as Priority) || 'Low'
    : formatCategory(value as Category) || 'Other'

  const sizeClass = size === 'sm' ? 'text-xs px-3 py-0.5' : 'text-sm px-3 py-1'

  return (
    <motion.span
      initial={animated ? { scale: 0.8, opacity: 0 } : undefined}
      animate={animated ? { scale: 1, opacity: 1 } : undefined}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        config.className,
        sizeClass
      )}
    >
      {isStatus && (
        <span className={clsx('w-1.5 h-1.5 rounded-full shrink-0', (config as typeof statusConfig[ComplaintStatus]).dot)} />
      )}
      {label}
    </motion.span>
  )
}

export default Badge
