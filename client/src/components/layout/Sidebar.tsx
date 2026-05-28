import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, FilePlus, FileText, ClipboardList,
  Users, Map, Zap, LogOut, ChevronLeft, ChevronRight
} from 'lucide-react'
import clsx from 'clsx'
import { useAuthStore } from '@/store/authStore'
import { Role } from '@/types'
import { getInitials } from '@/utils/formatters'
import Tooltip from '@/components/ui/Tooltip'

interface NavItem {
  label: string
  icon: React.ReactNode
  href: string
}

const citizenNav: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={18} />, href: '/citizen' },
  { label: 'Submit Complaint', icon: <FilePlus size={18} />, href: '/citizen/submit' },
  { label: 'My Complaints', icon: <FileText size={18} />, href: '/citizen' },
]

const officerNav: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={18} />, href: '/officer' },
  { label: 'Assigned Complaints', icon: <ClipboardList size={18} />, href: '/officer' },
]

const adminNav: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={18} />, href: '/admin' },
  { label: 'All Complaints', icon: <ClipboardList size={18} />, href: '/admin/complaints' },
  { label: 'Officers', icon: <Users size={18} />, href: '/admin/officers' },
  { label: 'Heatmap', icon: <Map size={18} />, href: '/admin' },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  if (!user) return null

  const navItems =
    user.role === Role.CITIZEN
      ? citizenNav
      : user.role === Role.OFFICER
      ? officerNav
      : adminNav

  const roleBadgeColor: Record<Role, string> = {
    [Role.CITIZEN]: 'bg-blue-50 text-blue-600',
    [Role.OFFICER]: 'bg-cyan-50 text-cyan-600',
    [Role.ADMIN]: 'bg-purple-50 text-purple-600',
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={clsx('flex items-center gap-3 px-4 py-5 border-b border-white/[0.08]', collapsed && 'justify-center px-2')}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-glow-blue shrink-0">
          <Zap size={18} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="text-lg font-bold text-white overflow-hidden whitespace-nowrap"
            >
              CivicPulse
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto scrollbar-hide">
        {navItems.map((item, idx) => {
          const isActive = location.pathname === item.href
          const linkEl = (
            <Link
              key={item.href + idx}
              to={item.href}
              onClick={onClose}
              className={clsx(
                'relative flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 group',
                collapsed && 'justify-center px-2',
                isActive
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              )}
            >
              <span className={clsx('shrink-0', isActive ? 'text-slate-900' : 'text-slate-300')}>{item.icon}</span>
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="text-sm font-medium overflow-hidden whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          )

          return collapsed ? (
            <Tooltip key={item.href + idx} content={item.label} side="right">
              {linkEl}
            </Tooltip>
          ) : linkEl
        })}
      </nav>

      {/* User + Collapse */}
      <div className="border-t border-white/[0.08] p-2 space-y-2">
        {/* Collapse toggle (desktop only) */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex w-full items-center justify-center p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        {/* User */}
        <div className={clsx('flex items-center gap-3 px-2 py-2', collapsed && 'justify-center')}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {getInitials(user.name)}
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="flex-1 min-w-0 overflow-hidden"
              >
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <span className={clsx('text-xs px-1.5 py-0.5 rounded-full', roleBadgeColor[user.role])}>
                  {user.role}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={handleLogout}
          className={clsx(
            'flex items-center gap-2 w-full px-3 py-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 text-sm',
            collapsed && 'justify-center'
          )}
        >
          <LogOut size={16} />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden whitespace-nowrap"
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="lg:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Mobile sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="lg:hidden fixed left-0 top-0 bottom-0 z-40 w-64"
        style={{ background: 'linear-gradient(to bottom, #0B1437, #0D1F5C)' }}
      >
        {SidebarContent}
      </motion.aside>

      {/* Desktop sidebar */}
      <aside
        className={clsx(
          'hidden lg:flex flex-col fixed left-0 top-16 bottom-0 z-30',
          'border-r border-white/[0.08] transition-all duration-300',
          collapsed ? 'w-16' : 'w-60'
        )}
        style={{ background: 'linear-gradient(to bottom, #0B1437, #0D1F5C)' }}
      >
        {SidebarContent}
      </aside>
    </>
  )
}

export default Sidebar
