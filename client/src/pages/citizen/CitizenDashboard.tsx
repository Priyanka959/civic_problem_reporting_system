import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, FileText, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useComplaints } from '@/hooks/useComplaints'
import { ComplaintStatus } from '@/types'
import PageWrapper from '@/components/layout/PageWrapper'
import ComplaintCard from '@/components/complaint/ComplaintCard'
import { SkeletonCard } from '@/components/ui/Spinner'
import { EmergencyButton } from '@/components/complaint/EmergencyButton'
import clsx from 'clsx'

const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const tabs = [
  { label: 'All', value: '' },
  { label: 'Pending', value: ComplaintStatus.PENDING },
  { label: 'In Progress', value: ComplaintStatus.IN_PROGRESS },
  { label: 'Resolved', value: ComplaintStatus.RESOLVED },
]

const CitizenDashboard = () => {
  const user = useAuthStore((s) => s.user)
  const { complaints, isLoading } = useComplaints()
  const [activeTab, setActiveTab] = useState<string>('')

  const filtered = activeTab
    ? complaints.filter((c) => c.status === activeTab)
    : complaints

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === ComplaintStatus.PENDING).length,
    resolved: complaints.filter((c) => c.status === ComplaintStatus.RESOLVED).length,
  }

  return (
    <PageWrapper>
      <EmergencyButton />
      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
        <div>
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-text-muted font-body mb-1"
          >
            {greeting()}, {user?.name?.split(' ')[0]} 👋
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="text-2xl font-bold font-display text-text-primary"
          >
            My Complaints
          </motion.h1>
        </div>
        <Link to="/citizen/submit">
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 bg-primary text-white h-10 px-4 rounded-xl text-sm font-medium font-body shadow-glow-blue hover:bg-blue-500 transition-all duration-200"
          >
            <Plus size={16} />
            New Complaint
          </motion.button>
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total', value: stats.total, icon: <FileText size={16} />, color: 'text-primary bg-primary/10' },
          { label: 'Pending', value: stats.pending, icon: <Clock size={16} />, color: 'text-warning bg-warning/10' },
          { label: 'Resolved', value: stats.resolved, icon: <CheckCircle size={16} />, color: 'text-success bg-success/10' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass p-4 rounded-2xl"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={clsx('w-7 h-7 rounded-lg flex items-center justify-center', s.color)}>
                {s.icon}
              </div>
              <span className="text-xs text-text-muted font-body">{s.label}</span>
            </div>
            <p className="text-2xl font-bold font-display text-text-primary">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-5 bg-white/[0.03] rounded-xl p-1 border border-white/[0.06] w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={clsx(
              'relative px-4 py-1.5 rounded-lg text-sm font-medium font-body transition-all duration-200',
              activeTab === tab.value
                ? 'text-text-primary'
                : 'text-text-muted hover:text-text-primary'
            )}
          >
            {activeTab === tab.value && (
              <motion.div
                layoutId="tab-bg"
                className="absolute inset-0 bg-white/10 rounded-lg"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Complaints list */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
            <AlertCircle size={28} className="text-text-muted" />
          </div>
          <h3 className="text-base font-semibold font-display text-text-primary mb-2">
            {activeTab ? 'No complaints here' : 'No complaints yet'}
          </h3>
          <p className="text-sm text-text-muted font-body mb-6">
            {activeTab ? 'Try a different filter.' : 'Report your first issue and help improve your city.'}
          </p>
          {!activeTab && (
            <Link to="/citizen/submit">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 bg-primary text-white h-10 px-5 rounded-xl text-sm font-medium font-body"
              >
                <Plus size={15} />
                Submit First Complaint
              </motion.button>
            </Link>
          )}
        </motion.div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c, i) => (
            <ComplaintCard
              key={c._id}
              complaint={c}
              href={`/citizen/complaints/${c._id}`}
              delay={i * 0.05}
            />
          ))}
        </div>
      )}

      {/* FAB */}
      <Link to="/citizen/submit">
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-primary shadow-glow-blue flex items-center justify-center text-white z-30 hover:bg-blue-500 transition-colors"
        >
          <Plus size={24} />
        </motion.button>
      </Link>
    </PageWrapper>
  )
}

export default CitizenDashboard
