import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Mail, Phone } from 'lucide-react'
import { adminApi } from '@/api/adminApi'
import { User } from '@/types'
import PageWrapper from '@/components/layout/PageWrapper'
import { SkeletonCard } from '@/components/ui/Spinner'
import { useToast } from '@/hooks/useToast'
import { formatDate, getInitials } from '@/utils/formatters'

const AdminOfficers = () => {
  const [officers, setOfficers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { show } = useToast()

  useEffect(() => {
    const load = async () => {
      setIsLoading(true)
      try {
        const data = await adminApi.getOfficers()
        setOfficers(data)
      } catch (err) {
        show(err instanceof Error ? err.message : 'Failed to load officers', 'error')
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
        <h1 className="text-2xl font-bold font-display text-text-primary">Officers</h1>
        <p className="text-sm text-text-muted font-body mt-0.5">
          {officers.length} officer{officers.length !== 1 ? 's' : ''} registered
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : officers.length === 0 ? (
        <div className="text-center py-20 glass rounded-2xl">
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-4 mx-auto">
            <Users size={26} className="text-text-muted" />
          </div>
          <h3 className="text-base font-semibold font-display text-text-primary mb-1">No officers yet</h3>
          <p className="text-sm text-text-muted font-body">Officers will appear here once they register.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {officers.map((officer, i) => (
            <motion.div
              key={officer._id}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
              whileHover={{ y: -3 }}
              className="glass p-5 rounded-2xl hover:shadow-glow-cyan transition-all duration-300 border border-white/[0.06] hover:border-white/[0.12]"
            >
              {/* Avatar + name */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-white text-lg font-bold font-display shrink-0">
                  {getInitials(officer.name)}
                </div>
                <div>
                  <h3 className="text-sm font-semibold font-display text-text-primary">{officer.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent/15 text-accent font-body">
                    Officer
                  </span>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-text-muted font-body">
                  <Mail size={12} className="text-text-muted shrink-0" />
                  <span className="truncate">{officer.email}</span>
                </div>
                {officer.phone && (
                  <div className="flex items-center gap-2 text-xs text-text-muted font-body">
                    <Phone size={12} className="text-text-muted shrink-0" />
                    <span>{officer.phone}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-text-muted font-body">
                  Joined {formatDate(officer.createdAt)}
                </span>
                <div className="flex items-center gap-1.5 text-xs font-body">
                  <div className="w-1.5 h-1.5 rounded-full bg-success" />
                  <span className="text-success">Active</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </PageWrapper>
  )
}

export default AdminOfficers
