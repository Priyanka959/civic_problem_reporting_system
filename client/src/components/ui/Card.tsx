import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
  delay?: number
  glow?: 'blue' | 'purple' | 'cyan' | 'green' | 'red' | 'none'
}

const glowClasses = {
  blue: 'hover:shadow-glow-blue',
  purple: 'hover:shadow-glow-purple',
  cyan: 'hover:shadow-glow-cyan',
  green: 'hover:shadow-glow-green',
  red: 'hover:shadow-glow-red',
  none: '',
}

const Card = ({ children, className, hover = false, onClick, delay = 0, glow = 'none' }: CardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, delay, ease: 'easeOut' }}
      whileHover={hover ? { y: -2, scale: 1.005 } : {}}
      onClick={onClick}
      className={clsx(
        'bg-white rounded-2xl border border-slate-100 shadow-sm p-5',
        hover && 'cursor-pointer transition-all duration-300',
        hover && glowClasses[glow],
        className
      )}
    >
      {children}
    </motion.div>
  )
}

export default Card
