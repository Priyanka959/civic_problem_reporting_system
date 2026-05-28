import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

interface MonthlyBarChartProps {
  data: Array<{ month: string; count: number }>
}

const CustomTooltip = ({
  active, payload, label
}: {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-3 py-2 rounded-xl border border-white/[0.08]">
        <p className="text-xs text-text-muted font-body mb-0.5">{label}</p>
        <p className="text-sm font-semibold text-primary font-body">{payload[0].value} complaints</p>
      </div>
    )
  }
  return null
}

const MonthlyBarChart = ({ data }: MonthlyBarChartProps) => {
  return (
    <div className="glass p-5 rounded-2xl">
      <h3 className="text-base font-semibold font-display text-text-primary mb-4">Monthly Trend</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barSize={24} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.05)"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59,130,246,0.05)' }} />
          <Bar
            dataKey="count"
            fill="url(#barGradient)"
            radius={[6, 6, 0, 0]}
          />
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.6} />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MonthlyBarChart
