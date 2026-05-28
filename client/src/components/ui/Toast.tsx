import { Toaster } from 'react-hot-toast'

const ToastProvider = () => {
  return (
    <Toaster
      position="top-right"
      gutter={8}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'rgba(13, 21, 38, 0.95)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          color: '#F1F5F9',
          borderRadius: '12px',
          fontSize: '14px',
          fontFamily: 'DM Sans, sans-serif',
          fontWeight: '500',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
          maxWidth: '380px',
        },
        success: {
          iconTheme: {
            primary: '#10B981',
            secondary: 'transparent',
          },
          style: {
            background: 'rgba(13, 21, 38, 0.95)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
          },
        },
        error: {
          iconTheme: {
            primary: '#EF4444',
            secondary: 'transparent',
          },
          style: {
            background: 'rgba(13, 21, 38, 0.95)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
          },
        },
      }}
    />
  )
}

export default ToastProvider
