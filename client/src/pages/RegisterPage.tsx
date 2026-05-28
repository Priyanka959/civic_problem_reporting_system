import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, User, Phone, Zap, Shield } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { validateEmail, validatePassword, validateName } from '@/utils/validators'
import { Role } from '@/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import clsx from 'clsx'

const roles = [
  { value: Role.CITIZEN, label: 'Citizen', desc: 'Report and track issues', color: 'border-primary/40 bg-primary/5' },
  { value: Role.OFFICER, label: 'Officer', desc: 'Resolve assigned issues', color: 'border-accent/40 bg-accent/5' },
  { value: Role.ADMIN, label: 'Admin', desc: 'Manage system and users', color: 'border-secondary/40 bg-secondary/5' },
]

const RegisterPage = () => {
  const { register, isLoading } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: Role.CITIZEN })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [shakeKey, setShakeKey] = useState(0)

  const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nameErr = validateName(form.name)
    const emailErr = validateEmail(form.email)
    const passErr = validatePassword(form.password)
    if (nameErr || emailErr || passErr) {
      setErrors({
        name: nameErr || '',
        email: emailErr || '',
        password: passErr || '',
      })
      setShakeKey((k) => k + 1)
      return
    }
    setErrors({})
    try {
      await register({ name: form.name, email: form.email, password: form.password, phone: form.phone, role: form.role })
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
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-secondary/8 blur-[100px] animate-pulse-glow" />
          <div className="absolute bottom-1/3 right-1/3 w-64 h-64 rounded-full bg-accent/6 blur-[80px]" />
        </div>
        <div className="relative z-10 px-12 max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-12">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-glow-blue">
              <Zap size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold font-display gradient-text">CivicPulse</span>
          </Link>
          <h2 className="text-3xl font-bold font-display text-text-primary mb-3">Join the movement</h2>
          <p className="text-text-muted font-body mb-8 leading-relaxed">
            Create an account to start reporting civic issues, tracking their resolution, and making your city a better place to live.
          </p>
          <motion.div
            animate={{ y: [-5, 7, -5] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="glass px-5 py-4 rounded-2xl border border-primary/20 inline-flex items-center gap-3"
          >
            <Shield size={18} className="text-primary" />
            <div>
              <p className="text-sm font-semibold font-display text-text-primary">100% Free for Citizens</p>
              <p className="text-xs text-text-muted font-body">No credit card required</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 lg:max-w-md flex items-center justify-center p-6 bg-surface overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm py-8"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="text-xl font-bold font-display gradient-text">CivicPulse</span>
          </div>

          <h1 className="text-2xl font-bold font-display text-text-primary mb-1">Create account</h1>
          <p className="text-sm text-text-muted font-body mb-8">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:text-blue-400 transition-colors">
              Sign in
            </Link>
          </p>

          {/* Role selector */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
            {roles.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => set('role', r.value)}
                className={clsx(
                  'p-3 rounded-xl border text-left transition-all duration-200',
                  form.role === r.value ? r.color + ' border-opacity-100' : 'border-white/[0.08] bg-white/[0.02] hover:bg-white/5'
                )}
              >
                <p className={clsx('text-sm font-semibold font-display', form.role === r.value ? 'text-text-primary' : 'text-text-muted')}>
                  {r.label}
                </p>
                <p className="text-xs text-text-muted font-body">{r.desc}</p>
              </button>
            ))}
          </div>

          <motion.form
            key={shakeKey}
            animate={shakeKey > 0 ? { x: [0, -8, 8, -6, 6, 0] } : {}}
            transition={{ duration: 0.4 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <Input
              label="Full Name"
              placeholder="Your full name"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              error={errors.name}
              leftIcon={<User size={15} />}
              autoComplete="name"
            />
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              error={errors.email}
              leftIcon={<Mail size={15} />}
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="Min. 8 characters"
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              error={errors.password}
              leftIcon={<Lock size={15} />}
              autoComplete="new-password"
            />
            <Input
              label="Phone (optional)"
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              leftIcon={<Phone size={15} />}
            />

            <Button type="submit" fullWidth loading={isLoading} size="lg">
              Create Account
            </Button>
          </motion.form>

          <p className="text-xs text-text-muted font-body text-center mt-6">
            By registering you agree to our{' '}
            <span className="text-primary cursor-pointer">Terms of Service</span>{' '}
            and{' '}
            <span className="text-primary cursor-pointer">Privacy Policy</span>
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default RegisterPage
