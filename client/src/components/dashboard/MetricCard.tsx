import { useEffect, useState, ReactNode } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import clsx from 'clsx'

interface MetricCardProps {
  title: string
  value: number
  icon: ReactNode
  color: 'blue' | 'amber' | 'cyan' | 'green' | 'red' | 'purple'
  trend?: { value: number; direction: 'up' | 'down' }
  suffix?: string
  delay?: number
}

const colorMap = {
  blue: {
    icon: 'bg-blue-50 text-blue-500',
    glow: 'hover:shadow-glow-blue',
    text: 'text-blue-500',
    ring: 'ring-blue-200',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-500',
    glow: 'hover:shadow-glow-amber',
    text: 'text-amber-500',
    ring: 'ring-amber-200',
  },
  cyan: {
    icon: 'bg-cyan-50 text-cyan-500',
    glow: 'hover:shadow-glow-cyan',
    text: 'text-cyan-500',
    ring: 'ring-cyan-200',
  },
  green: {
    icon: 'bg-emerald-50 text-emerald-500',
    glow: 'hover:shadow-glow-green',
    text: 'text-emerald-500',
    ring: 'ring-emerald-200',
  },
  red: {
    icon: 'bg-red-50 text-red-500',
    glow: 'hover:shadow-glow-red',
    text: 'text-red-500',
    ring: 'ring-red-200',
  },
  purple: {
    icon: 'bg-purple-50 text-purple-500',
    glow: 'hover:shadow-glow-purple',
    text: 'text-purple-500',
    ring: 'ring-purple-200',
  },
}

const AnimatedNumber = ({ value, suffix = '' }: { value: number; suffix?: string }) => {
  const motionValue = useMotionValue(0)
  const spring = useSpring(motionValue, { stiffness: 80, damping: 20 })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    motionValue.set(value)
    const unsubscribe = spring.on('change', (v) => setDisplay(Math.round(v)))
    return unsubscribe
  }, [value, motionValue, spring])

  return (
    <span className="tabular-nums">
      {display.toLocaleString()}{suffix}
    </span>
  )
}

const MetricCard = ({ title, value, icon, color, trend, suffix = '', delay = 0 }: MetricCardProps) => {
  const c = colorMap[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      whileHover={{ y: -3 }}
      className={clsx(
        'bg-white rounded-2xl border border-slate-100 shadow-sm p-5 transition-all duration-300 cursor-default',
        c.glow
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', c.icon)}>
          {icon}
        </div>
      </div>

      <p className="text-2xl font-bold text-slate-900 mb-2">
        <AnimatedNumber value={value} suffix={suffix} />
      </p>

      {trend && (
        <div className="flex items-center gap-1.5">
          {trend.direction === 'up' ? (
            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 text-xs font-medium rounded-full px-2.5 py-0.5">
              <TrendingUp size={12} />
              {trend.value}%
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 bg-red-50 text-red-500 text-xs font-medium rounded-full px-2.5 py-0.5">
              <TrendingDown size={12} />
              {trend.value}%
            </span>
          )}
          <span className="text-xs text-slate-400">this month</span>
        </div>
      )}
    </motion.div>
  )
}

export default MetricCard
