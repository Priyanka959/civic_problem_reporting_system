import { useEffect, useState } from 'react'
import { useMotionValue, useSpring } from 'framer-motion'
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts'

interface ResolutionGaugeProps {
  rate: number
}

const ResolutionGauge = ({ rate }: ResolutionGaugeProps) => {
  const motionValue = useMotionValue(0)
  const spring = useSpring(motionValue, { stiffness: 60, damping: 18 })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    motionValue.set(rate)
    const unsubscribe = spring.on('change', (v) => setDisplay(Math.round(v)))
    return unsubscribe
  }, [rate, motionValue, spring])

  const data = [
    { name: 'Resolved', value: rate, fill: 'url(#gaugeGradient)' },
    { name: 'Remaining', value: 100 - rate, fill: 'rgba(255,255,255,0.04)' },
  ]

  const color = rate >= 80 ? '#10B981' : rate >= 50 ? '#F59E0B' : '#EF4444'

  return (
    <div className="glass p-5 rounded-2xl">
      <h3 className="text-base font-semibold font-display text-text-primary mb-4">Resolution Rate</h3>
      <div className="relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height={180}>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="60%"
            outerRadius="90%"
            barSize={14}
            data={data}
            startAngle={90}
            endAngle={-270}
          >
            <defs>
              <linearGradient id="gaugeGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#3B82F6" />
              </linearGradient>
            </defs>
            <RadialBar dataKey="value" cornerRadius={8} background={false} />
          </RadialBarChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-3xl font-bold font-display"
            style={{ color }}
          >
            {display}%
          </span>
          <span className="text-xs text-text-muted font-body mt-1">Resolved</span>
        </div>
      </div>

      <div className="mt-2 space-y-2">
        {[
          { label: 'Excellent', threshold: 80, color: 'text-success' },
          { label: 'Good', threshold: 50, color: 'text-warning' },
          { label: 'Needs Attention', threshold: 0, color: 'text-danger' },
        ].map(({ label, threshold, color: c }) => (
          <div key={label} className="flex items-center justify-between text-xs font-body">
            <span className="text-text-muted">{label}</span>
            <span className={c}>≥ {threshold}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ResolutionGauge
