import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'
import { useSocket } from '@/hooks/useSocket'
import { useNavigate } from 'react-router-dom'

interface EmergencyEvent {
  complaintId?: string
  title?: string
  category?: string
  location?: any
  complaint?: any
  type: string
}

export const EmergencyBanner: React.FC = () => {
  const { onEmergencyEvent } = useSocket()
  const [activeEmergencies, setActiveEmergencies] = useState<EmergencyEvent[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    const handleNew = (data: any) => {
      setActiveEmergencies(prev => [...prev, { ...data, type: 'new' }])
    }
    const handleUnassigned = (data: any) => {
      setActiveEmergencies(prev => [...prev, { ...data, title: 'URGENT: Unassigned Emergency', type: 'unassigned' }])
    }
    const handleEscalated = (data: any) => {
      setActiveEmergencies(prev => [...prev, { ...data, title: 'ESCALATION 5-MIN TIMEOUT', type: 'escalated' }])
    }

    const unsubNew = onEmergencyEvent('new_emergency', handleNew)
    const unsubUnassigned = onEmergencyEvent('emergency:unassigned', handleUnassigned)
    const unsubEscalated = onEmergencyEvent('emergency:escalated', handleEscalated)

    return () => {
      if (unsubNew) unsubNew()
      if (unsubUnassigned) unsubUnassigned()
      if (unsubEscalated) unsubEscalated()
    }
  }, [onEmergencyEvent])

  const dismiss = (index: number) => {
    setActiveEmergencies(prev => prev.filter((_, i) => i !== index))
  }

  const handleAction = (eventId: string | undefined, index: number) => {
    if (eventId) {
      navigate(`/admin/complaints/${eventId}`)
    }
    dismiss(index)
  }

  return (
    <div className="fixed top-20 right-4 z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {activeEmergencies.map((em, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className={`pointer-events-auto rounded-xl shadow-2xl overflow-hidden border-l-4 ${
              em.type === 'escalated' ? 'border-red-600 bg-red-50' : 'border-orange-500 bg-orange-50'
            }`}
          >
            <div className="p-4 flex gap-4">
              <div className="mt-1">
                <AlertTriangle className={em.type === 'escalated' ? 'text-red-600' : 'text-orange-500'} size={24} />
              </div>
              <div className="flex-1">
                <h3 className={`font-bold ${em.type === 'escalated' ? 'text-red-800' : 'text-orange-800'}`}>
                  {em.title || 'EMERGENCY ALERT'}
                </h3>
                {em.category && <p className="text-sm mt-1 mb-2 font-medium">{em.category}</p>}
                {em.complaintId && (
                  <button 
                    onClick={() => handleAction(em.complaintId || em.complaint?._id, idx)}
                    className={`mt-2 text-xs px-3 py-1.5 rounded-md font-bold text-white shadow-sm ${
                      em.type === 'escalated' ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-600 hover:bg-orange-700'
                    }`}
                  >
                    View Details
                  </button>
                )}
              </div>
              <button onClick={() => dismiss(idx)} className="text-gray-400 hover:text-gray-600 self-start">
                <X size={20} />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}