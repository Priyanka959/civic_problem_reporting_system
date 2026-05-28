import toast from 'react-hot-toast'
import { useCallback, useMemo } from 'react'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface ToastOptions {
  duration?: number
}

export const useToast = () => {
  const show = useCallback((message: string, type: ToastType = 'info', options?: ToastOptions) => {
    const duration = options?.duration ?? 4000

    switch (type) {
      case 'success':
        toast.success(message, { duration })
        break
      case 'error':
        toast.error(message, { duration })
        break
      case 'warning':
        toast(message, {
          duration,
          icon: '⚠️',
          style: {
            background: 'rgba(245,158,11,0.15)',
            border: '1px solid rgba(245,158,11,0.3)',
            color: '#F59E0B',
          },
        })
        break
      case 'info':
      default:
        toast(message, {
          duration,
          icon: 'ℹ️',
          style: {
            background: 'rgba(59,130,246,0.15)',
            border: '1px solid rgba(59,130,246,0.3)',
            color: '#3B82F6',
          },
        })
        break
    }
  }, [])

  return useMemo(() => ({ show }), [show])
}
