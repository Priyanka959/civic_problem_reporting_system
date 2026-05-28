import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '@/store/authStore'
import { StatusUpdate } from '@/types'

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)
  const token = useAuthStore((s) => s.token)

  useEffect(() => {
    if (!token) return

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket'],
    })

    socketRef.current = socket

    socket.on('connect', () => setIsConnected(true))
    socket.on('disconnect', () => setIsConnected(false))

    return () => {
      socket.disconnect()
      socketRef.current = null
      setIsConnected(false)
    }
  }, [token])

  const joinRoom = (complaintId: string) => {
    socketRef.current?.emit('join_complaint', { complaintId })
  }

  const leaveRoom = (complaintId: string) => {
    socketRef.current?.emit('leave_complaint', { complaintId })
  }

  const onStatusUpdate = (callback: (update: StatusUpdate) => void) => {
    socketRef.current?.on('status_update', callback)
    return () => {
      socketRef.current?.off('status_update', callback)
    }
  }

  const onEmergencyEvent = (event: string, callback: (data: any) => void) => {
    socketRef.current?.on(event, callback)
    return () => {
      socketRef.current?.off(event, callback)
    }
  }

  return { 
    isConnected, 
    joinRoom, 
    leaveRoom, 
    onStatusUpdate, 
    onEmergencyEvent 
  }
}
