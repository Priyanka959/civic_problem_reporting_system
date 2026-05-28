import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Category } from '@/types'

interface CategoryPieChartProps {
  data: Record<string, number>
}

const CATEGORY_COLORS: Record<string, string> = {
  [Category.ROAD]: '#F59E0B',
  [Category.WATER]: '#3B82F6',
  [Category.ELECTRICITY]: '#EAB308',
  [Category.SANITATION]: '#10B981',
  [Category.NOISE]: '#EF4444',
  [Category.ILLEGAL_CONSTRUCTION]: '#F97316',
  [Category.STRAY_ANIMALS]: '#64748B',
  [Category.PARKS]: '#14B8A6',
  [Category.OTHER]: '#8B5CF6',
}

const CATEGORY_LABELS: Record<string, string> = {
  [Category.ROAD]: 'Road',
  [Category.WATER]: 'Water',
  [Category.ELECTRICITY]: 'Electricity',
  [Category.SANITATION]: 'Sanitation',
  [Category.NOISE]: 'Noise',
  [Category.ILLEGAL_CONSTRUCTION]: 'Illegal Construction',
  [Category.STRAY_ANIMALS]: 'Stray Animals',
  [Category.PARKS]: 'Parks',
  [Category.OTHER]: 'Other',
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { fill: string } }> }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-3 py-2 rounded-xl border border-white/[0.08]">
        <p className="text-sm font-medium text-text-primary font-body">{payload[0].name}</p>
        <p className="text-xs text-text-muted font-body">{payload[0].value} complaints</p>
      </div>
    )
  }
  return null
}

const CategoryPieChart = ({ data }: CategoryPieChartProps) => {
  const chartData = Object.entries(data).map(([key, value]) => ({
    name: CATEGORY_LABELS[key] || key,
    value,
    fill: CATEGORY_COLORS[key] || '#8B5CF6',
  }))

  return (
    <div className="glass p-5 rounded-2xl">
      <h3 className="text-base font-semibold font-display text-text-primary mb-4">By Category</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
            strokeWidth={0}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} opacity={0.9} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', fontFamily: 'DM Sans', color: '#64748B' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export default CategoryPieChart
