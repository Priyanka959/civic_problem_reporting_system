import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Zap, Users, CheckCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { validateEmail, validatePassword } from '@/utils/validators'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

const socialProofItems = [
  { icon: <CheckCircle size={14} />, text: '12,400+ issues resolved' },
  { icon: <Users size={14} />, text: 'Trusted by 50+ municipalities' },
  { icon: <Zap size={14} />, text: 'AI-powered classification' },
]

const LoginPage = () => {
  const { login, isLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [shakeKey, setShakeKey] = useState(0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const emailErr = validateEmail(email)
    const passErr = validatePassword(password)
    if (emailErr || passErr) {
      setErrors({ email: emailErr || undefined, password: passErr || undefined })
      setShakeKey((k) => k + 1)
      return
    }
    setErrors({})
    try {
      await login({ email, password })
    } catch {
      setShakeKey((k) => k + 1)
    }
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/3 w-80 h-80 rounded-full bg-primary/10 blur-[100px] animate-pulse-glow" />
          <div className="absolute bottom-1/4 right-1/4 w-60 h-60 rounded-full bg-secondary/8 blur-[80px] animate-pulse-glow" style={{ animationDelay: '1.5s' }} />
        </div>

        <div className="relative z-10 px-12 max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-12">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-glow-blue">
              <Zap size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold font-display gradient-text">CivicPulse</span>
          </Link>

          <h2 className="text-3xl font-bold font-display text-text-primary mb-3">
            Welcome back
          </h2>
          <p className="text-text-muted font-body mb-10">
            Sign in to track your complaints, manage your city, or help citizens resolve issues.
          </p>

          <div className="space-y-3">
            {socialProofItems.map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <div className="text-primary">{item.icon}</div>
                <span className="text-sm text-text-muted font-body">{item.text}</span>
              </div>
            ))}
          </div>

          {/* Floating stat cards */}
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
            className="mt-12 glass px-5 py-4 rounded-2xl border border-success/20 inline-block"
          >
            <p className="text-2xl font-bold font-display text-success">98%</p>
            <p className="text-xs text-text-muted font-body">Citizen satisfaction rate</p>
          </motion.div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 lg:max-w-md flex items-center justify-center p-6 bg-surface">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="text-xl font-bold font-display gradient-text">CivicPulse</span>
          </div>

          <h1 className="text-2xl font-bold font-display text-text-primary mb-1">Sign in</h1>
          <p className="text-sm text-text-muted font-body mb-8">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary hover:text-blue-400 transition-colors">
              Create one
            </Link>
          </p>

          <motion.form
            key={shakeKey}
            animate={shakeKey > 0 ? { x: [0, -8, 8, -6, 6, 0] } : {}}
            transition={{ duration: 0.4 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              leftIcon={<Mail size={15} />}
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              leftIcon={<Lock size={15} />}
              autoComplete="current-password"
            />

            <Button type="submit" fullWidth loading={isLoading} size="lg">
              Sign In
            </Button>
          </motion.form>

          <p className="text-xs text-text-muted font-body text-center mt-6">
            By signing in you agree to our{' '}
            <span className="text-primary cursor-pointer">Terms of Service</span>
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default LoginPage
