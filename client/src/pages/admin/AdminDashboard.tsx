import { useEffect, useState } from 'react'
import { FileText, Clock, Loader, CheckCircle } from 'lucide-react'
import { adminApi } from '@/api/adminApi'
import { DashboardStats, HeatmapPoint } from '@/types'
import PageWrapper from '@/components/layout/PageWrapper'
import MetricCard from '@/components/dashboard/MetricCard'
import CategoryPieChart from '@/components/dashboard/CategoryPieChart'
import MonthlyBarChart from '@/components/dashboard/MonthlyBarChart'
import ResolutionGauge from '@/components/dashboard/ResolutionGauge'
import HeatmapView from '@/components/map/HeatmapView'
import { SkeletonMetric } from '@/components/ui/Spinner'
import { useToast } from '@/hooks/useToast'

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [heatmap, setHeatmap] = useState<HeatmapPoint[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { show } = useToast()

  useEffect(() => {
    const load = async () => {
      setIsLoading(true)
      try {
        const [s, h] = await Promise.all([adminApi.getDashboard(), adminApi.getHeatmap()])
        setStats(s)
        setHeatmap(h)
      } catch (err) {
        // useToast is safe but removing from dependency prevents any possible loop if its ref changes
        // in some hot reloading edges
        show(err instanceof Error ? err.message : 'Failed to load dashboard', 'error')
      } finally {
        setIsLoading(false)
      }
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <PageWrapper>
      <div className="mb-7">
        <h1 className="text-2xl font-bold font-display text-text-primary">Admin Dashboard</h1>
        <p className="text-sm text-text-muted font-body mt-0.5">City-wide overview and analytics</p>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonMetric key={i} />)
        ) : stats ? (
          <>
            <MetricCard title="Total Complaints" value={stats.total} icon={<FileText size={18} />} color="blue" delay={0} />
            <MetricCard title="Pending" value={stats.pending} icon={<Clock size={18} />} color="amber" delay={0.08} />
            <MetricCard title="In Progress" value={stats.inProgress} icon={<Loader size={18} />} color="cyan" delay={0.16} />
            <MetricCard title="Resolved" value={stats.resolved} icon={<CheckCircle size={18} />} color="green" delay={0.24} />
          </>
        ) : null}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {stats ? (
          <>
            <CategoryPieChart data={stats.byCategory} />
            <MonthlyBarChart data={stats.monthlyTrend} />
          </>
        ) : (
          <>
            <div className="glass rounded-2xl p-5 h-64 shimmer-bg" />
            <div className="glass rounded-2xl p-5 h-64 shimmer-bg" />
          </>
        )}
      </div>

      {/* Gauge row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {stats ? (
          <ResolutionGauge rate={stats.resolutionRate} />
        ) : (
          <div className="glass rounded-2xl p-5 h-64 shimmer-bg" />
        )}
        <div className="md:col-span-2 glass p-5 rounded-2xl">
          <h3 className="text-base font-semibold font-display text-text-primary mb-4">Quick Stats</h3>
          <div className="space-y-3">
            {stats && [
              { label: 'Resolution Rate', value: `${Math.round(stats.resolutionRate)}%`, color: 'text-success' },
              { label: 'Total Officers', value: '—', color: 'text-accent' },
              { label: 'Avg Response Time', value: '4h', color: 'text-warning' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                <span className="text-sm text-text-muted font-body">{item.label}</span>
                <span className={`text-sm font-semibold font-display ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <HeatmapView points={heatmap} />
    </PageWrapper>
  )
}

export default AdminDashboard
