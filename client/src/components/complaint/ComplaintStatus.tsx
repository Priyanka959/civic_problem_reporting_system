import { motion } from 'framer-motion'
import { CheckCircle, Clock, Loader, Circle } from 'lucide-react'
import clsx from 'clsx'
import { ComplaintStatus } from '@/types'
import { formatDateTime } from '@/utils/formatters'

interface TimelineEvent {
  status: ComplaintStatus
  label: string
  timestamp?: string
  note?: string
}

interface ComplaintStatusTimelineProps {
  currentStatus: ComplaintStatus
  createdAt: string
  updatedAt: string
  resolution?: string
}

const ComplaintStatusTimeline = ({
  currentStatus,
  createdAt,
  updatedAt,
  resolution,
}: ComplaintStatusTimelineProps) => {
  const steps: TimelineEvent[] = [
    {
      status: ComplaintStatus.PENDING,
      label: 'Complaint Submitted',
      timestamp: createdAt,
      note: 'Your complaint has been received and is awaiting review.',
    },
    {
      status: ComplaintStatus.IN_PROGRESS,
      label: 'Under Investigation',
      timestamp:
        currentStatus !== ComplaintStatus.PENDING ? updatedAt : undefined,
      note: 'An officer has been assigned and is working on your complaint.',
    },
    {
      status: ComplaintStatus.RESOLVED,
      label: 'Resolved',
      timestamp:
        currentStatus === ComplaintStatus.RESOLVED ? updatedAt : undefined,
      note: resolution || 'Issue has been resolved.',
    },
  ]

  const statusOrder = [
    ComplaintStatus.PENDING,
    ComplaintStatus.IN_PROGRESS,
    ComplaintStatus.RESOLVED,
  ]
  const currentIdx = statusOrder.indexOf(currentStatus)

  return (
    <div className="space-y-0">
      {steps.map((step, idx) => {
        const isCompleted = idx < currentIdx
        const isCurrent = idx === currentIdx
        const isPending = idx > currentIdx
        const isLast = idx === steps.length - 1

        return (
          <div key={step.status} className="flex gap-4">
            {/* Icon column */}
            <div className="flex flex-col items-center">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: idx * 0.15, type: 'spring', stiffness: 300, damping: 20 }}
                className={clsx(
                  'w-9 h-9 rounded-full flex items-center justify-center shrink-0 z-10',
                  isCompleted && 'bg-success/20 text-success',
                  isCurrent && 'bg-primary/20 text-primary',
                  isPending && 'bg-white/5 text-text-muted'
                )}
              >
                {isCompleted ? (
                  <CheckCircle size={18} />
                ) : isCurrent ? (
                  currentStatus === ComplaintStatus.IN_PROGRESS ? (
                    <Loader size={18} className="animate-spin" />
                  ) : (
                    <Clock size={18} />
                  )
                ) : (
                  <Circle size={18} />
                )}
              </motion.div>
              {!isLast && (
                <div
                  className={clsx(
                    'w-0.5 flex-1 my-1 min-h-[2rem]',
                    isCompleted ? 'bg-success/30' : 'bg-white/[0.06]'
                  )}
                />
              )}
            </div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.15 + 0.1 }}
              className={clsx('pb-6', isLast && 'pb-0')}
            >
              <p
                className={clsx(
                  'text-sm font-semibold font-display mb-0.5',
                  isCompleted || isCurrent ? 'text-text-primary' : 'text-text-muted'
                )}
              >
                {step.label}
              </p>
              {step.timestamp && (
                <p className="text-xs text-text-muted font-body mb-1">
                  {formatDateTime(step.timestamp)}
                </p>
              )}
              {(isCompleted || isCurrent) && (
                <p className="text-xs text-text-muted font-body">{step.note}</p>
              )}
            </motion.div>
          </div>
        )
      })}
    </div>
  )
}

export default ComplaintStatusTimeline
