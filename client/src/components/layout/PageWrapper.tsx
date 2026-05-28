import { ReactNode, useState } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

interface PageWrapperProps {
  children: ReactNode
  className?: string
  noPadding?: boolean
}

const PageWrapper = ({ children, className, noPadding = false }: PageWrapperProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#F0F2F8]">
      <Navbar
        onMenuClick={() => setSidebarOpen((o) => !o)}
        isSidebarOpen={sidebarOpen}
      />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main
        className={clsx(
          'min-h-screen',
          'lg:ml-60 transition-all duration-300',
          !noPadding && 'px-4 pb-4 md:px-6 md:pb-6 lg:px-8 lg:pb-8 pt-20 md:pt-24 lg:pt-28',
          noPadding && 'pt-16',
          className
        )}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="max-w-7xl mx-auto"
        >
          {children}
        </motion.div>
      </main>
    </div>
  )
}

export default PageWrapper
