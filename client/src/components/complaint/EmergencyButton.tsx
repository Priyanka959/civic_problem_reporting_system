import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, Flame, Zap, Droplets, MapPin, X, Loader2 } from 'lucide-react'
import { useComplaints } from '@/hooks/useComplaints'

const EMERGENCY_TYPES = [
  { id: 'fire', icon: Flame, label: 'Fire', color: 'bg-red-500' },
  { id: 'electric', icon: Zap, label: 'Electric Hazard', color: 'bg-yellow-500' },
  { id: 'gas', icon: AlertCircle, label: 'Gas Leak', color: 'bg-orange-500' },
  { id: 'accident', icon: Droplets, label: 'Severe Accident', color: 'bg-rose-600' },
]

export const EmergencyButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedEmergency, setSelectedEmergency] = useState<typeof EMERGENCY_TYPES[0] | null>(null)
  const { reportEmergency } = useComplaints(false)

  const handleEmergencySelect = (type: typeof EMERGENCY_TYPES[0]) => {
    setSelectedEmergency(type)
  }

  const confirmEmergency = async () => {
    if (!selectedEmergency) return

    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser. Please call 911.')
      setSelectedEmergency(null)
      return
    }

    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await reportEmergency({
            title: `EMERGENCY: ${selectedEmergency.label}`,
            description: `Automatic emergency alert triggered for ${selectedEmergency.label}`,
            location: {
              coordinates: [position.coords.longitude, position.coords.latitude],
              address: 'GPS Auto-located',
            },
          })
          setIsOpen(false)
          setSelectedEmergency(null)
        } finally {
          setLoading(false)
        }
      },
      (error) => {
        console.error('Error getting location', error)
        alert('Could not get your location. Please call 911.')
        setLoading(false)
        setSelectedEmergency(null)
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    )
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-[5.5rem] right-8 z-50 bg-red-600 hover:bg-red-700 text-white rounded-full p-4 shadow-2xl flex items-center justify-center animate-bounce transition-colors hover:animate-none"
        title="Quick Emergency Action"
      >
        <AlertCircle size={32} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4 cursor-pointer"
            onClick={() => {
              setIsOpen(false)
              setSelectedEmergency(null)
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl w-full max-w-md overflow-hidden cursor-default"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-red-600 p-6 text-white relative">
                <button
                  onClick={() => {
                    setIsOpen(false)
                    setSelectedEmergency(null)
                  }}
                  className="absolute top-4 right-4 text-white/80 hover:text-white"
                  disabled={loading}
                >
                  <X size={24} />
                </button>
                <div className="flex items-center gap-3 mb-2">
                  <AlertCircle size={32} />
                  <h2 className="text-2xl font-bold">Emergency Action</h2>
                </div>
                <p className="text-red-100">Select the type of emergency for immediate auto-dispatch.</p>
              </div>

              <div className="p-6">
                {loading ? (
                  <div className="py-12 flex flex-col items-center justify-center text-gray-500">
                    <Loader2 className="animate-spin mb-4 text-red-600" size={48} />
                    <p className="text-lg animate-pulse">Acquiring GPS location & dispatching...</p>
                  </div>
                ) : selectedEmergency ? (
                  <div className="py-6 flex flex-col items-center justify-center text-center">
                    <div className={`${selectedEmergency.color} text-white p-4 rounded-full mb-4 inline-flex items-center justify-center`}>
                      <selectedEmergency.icon size={48} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Confirm {selectedEmergency.label} Emergency</h3>
                    <p className="text-gray-600 mb-8">Are you sure you want to report this emergency? Emergency services will be dispatched immediately.</p>
                    <div className="flex gap-4 w-full">
                      <button
                        onClick={() => setSelectedEmergency(null)}
                        className="flex-1 py-3 px-4 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-50 transition-colors"
                      >
                        Not Continue
                      </button>
                      <button
                        onClick={confirmEmergency}
                        className="flex-1 py-3 px-4 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors"
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {EMERGENCY_TYPES.map((type) => {
                      const Icon = type.icon
                      return (
                        <button
                          key={type.id}
                          onClick={() => handleEmergencySelect(type)}
                          className={`${type.color} text-white p-6 rounded-xl flex flex-col items-center justify-center gap-3 hover:opacity-90 transition-opacity active:scale-95`}
                        >
                          <Icon size={40} />
                          <span className="font-bold text-center">{type.label}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
                
                <div className="mt-6 flex items-start gap-2 text-sm text-gray-500 bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <MapPin size={20} className="text-gray-400 shrink-0" />
                  <p>Your exact GPS location will be captured and sent directly to the nearest available unit immediately.</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}