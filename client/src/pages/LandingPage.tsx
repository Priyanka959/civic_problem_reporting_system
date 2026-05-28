import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import {
  Zap, Brain, MapPin, BarChart3, ArrowRight,
  CheckCircle, AlertTriangle, Clock, Users, Shield
} from 'lucide-react'
import Button from '@/components/ui/Button'
import Navbar from '@/components/layout/Navbar'

const stats = [
  { value: 12400, label: 'Complaints Resolved', suffix: '+' },
  { value: 52, label: 'Cities Connected', suffix: '' },
  { value: 4, label: 'Avg Response Time', suffix: 'h' },
  { value: 98, label: 'Satisfaction Rate', suffix: '%' },
]

const features = [
  {
    icon: <Brain size={24} />,
    title: 'AI Classification',
    description: 'Gemini AI automatically categorizes and prioritizes every complaint, ensuring the right team responds first.',
    color: 'from-primary to-accent',
    glow: 'shadow-glow-blue',
  },
  {
    icon: <Clock size={24} />,
    title: 'Real-time Tracking',
    description: 'Follow your complaint from submission to resolution with live WebSocket updates — no more wondering.',
    color: 'from-secondary to-primary',
    glow: 'shadow-glow-purple',
  },
  {
    icon: <BarChart3 size={24} />,
    title: 'Analytics Dashboard',
    description: 'Administrators gain deep insight through interactive charts, trend analysis, and officer performance metrics.',
    color: 'from-accent to-success',
    glow: 'shadow-glow-cyan',
  },
  {
    icon: <MapPin size={24} />,
    title: 'Geo Mapping',
    description: 'Visual heatmaps reveal problem hotspots, enabling proactive resource allocation across the city.',
    color: 'from-success to-accent',
    glow: 'shadow-glow-green',
  },
]

const steps = [
  {
    num: '01',
    icon: <AlertTriangle size={20} />,
    title: 'Report an Issue',
    desc: 'Submit a complaint with photo, description, and pinned location in under 2 minutes.',
  },
  {
    num: '02',
    icon: <Brain size={20} />,
    title: 'AI Processes It',
    desc: 'Our AI instantly classifies the issue, assigns priority, and routes it to the right department.',
  },
  {
    num: '03',
    icon: <CheckCircle size={20} />,
    title: 'Issue Gets Resolved',
    desc: 'Officers address the problem and mark it resolved. You get notified every step of the way.',
  },
]

const AnimatedCounter = ({ value, suffix }: { value: number; suffix: string }) => {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  return (
    <span ref={ref}>
      {inView ? (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {value.toLocaleString()}{suffix}
        </motion.span>
      ) : (
        <span>0{suffix}</span>
      )}
    </span>
  )
}

const LandingPage = () => {
  const featuresRef = useRef(null)
  const featuresInView = useInView(featuresRef, { once: true, margin: '-100px' })
  const statsRef = useRef(null)
  const statsInView = useInView(statsRef, { once: true, margin: '-80px' })

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        {/* Animated mesh bg */}
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/8 blur-[120px] animate-pulse-glow" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-secondary/8 blur-[100px] animate-pulse-glow" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-accent/6 blur-[80px]" />
        </div>

        {/* Floating glassmorphism cards */}
        <motion.div
          animate={{ y: [-8, 8, -8] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          className="absolute top-32 left-8 lg:left-24 glass px-4 py-3 rounded-2xl border border-white/[0.08] hidden md:block"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs font-body text-text-muted">42 resolved today</span>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [8, -8, 8] }}
          transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.5 }}
          className="absolute top-40 right-8 lg:right-24 glass px-4 py-3 rounded-2xl border border-warning/20 hidden md:block"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={12} className="text-warning" />
            <span className="text-xs font-body text-text-muted">New: Road Issue #2847</span>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [-6, 10, -6] }}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
          className="absolute bottom-32 left-8 lg:left-32 glass px-4 py-3 rounded-2xl border border-primary/20 hidden lg:block"
        >
          <div className="flex items-center gap-2">
            <Brain size={12} className="text-primary" />
            <span className="text-xs font-body text-text-muted">AI classified · 98% confidence</span>
          </div>
        </motion.div>

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6">
              <Zap size={13} className="text-primary" />
              <span className="text-xs font-medium font-body text-primary">
                AI-Powered City Management Platform
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold font-display leading-[1.05] mb-6">
              <span className="text-text-primary">Smart Cities</span>
              <br />
              <span className="gradient-text">Start With Smart</span>
              <br />
              <span className="text-text-primary">Citizens</span>
            </h1>

            <p className="text-lg text-text-muted font-body max-w-2xl mx-auto mb-10 leading-relaxed">
              Report civic issues, track resolutions in real-time, and help your city work better —
              all powered by AI classification and live officer coordination.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register">
                <Button size="lg" rightIcon={<ArrowRight size={18} />}>
                  Report an Issue
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="ghost" size="lg">
                  View Dashboard
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center gap-6 mt-10">
              {[
                { icon: <Shield size={14} />, text: 'Secure & Private' },
                { icon: <Users size={14} />, text: 'Trusted by 50+ Municipalities' },
                { icon: <Zap size={14} />, text: 'Free for Citizens' },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-1.5 text-xs text-text-muted font-body">
                  <span className="text-primary">{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section ref={featuresRef} className="py-24 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={featuresInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold font-display text-text-primary mb-4">
              Everything your city needs
            </h2>
            <p className="text-text-muted font-body max-w-xl mx-auto">
              A complete platform for citizens, officers, and administrators to work together seamlessly.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={featuresInView ? { opacity: 1, y: 0, scale: 1 } : {}}
                transition={{ duration: 0.45, delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className={`glass p-6 rounded-2xl transition-all duration-300 ${f.glow} hover:border-white/[0.12]`}
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white mb-4 shadow-inner`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold font-display text-text-primary mb-2">{f.title}</h3>
                <p className="text-sm text-text-muted font-body leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section ref={statsRef} className="py-16 px-6 border-y border-white/[0.06]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={statsInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="text-center"
            >
              <p className="text-4xl font-extrabold font-display gradient-text mb-2">
                <AnimatedCounter value={s.value} suffix={s.suffix} />
              </p>
              <p className="text-sm text-text-muted font-body">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold font-display text-text-primary mb-4">How it works</h2>
            <p className="text-text-muted font-body">Three simple steps from problem to resolution</p>
          </div>

          <div className="relative">
            {/* Connecting line */}
            <div className="absolute top-10 left-[calc(16.67%-1px)] right-[calc(16.67%-1px)] h-px bg-gradient-to-r from-primary/20 via-accent/40 to-success/20 hidden md:block" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {steps.map((s, i) => (
                <motion.div
                  key={s.num}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.15 }}
                  className="text-center"
                >
                  <div className="relative inline-flex mb-5">
                    <div className="w-20 h-20 rounded-2xl glass border border-white/[0.08] flex items-center justify-center text-primary">
                      {s.icon}
                    </div>
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-white text-xs font-bold font-display flex items-center justify-center">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold font-display text-text-primary mb-2">{s.title}</h3>
                  <p className="text-sm text-text-muted font-body leading-relaxed">{s.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center glass rounded-3xl p-12 border border-white/[0.08] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5" />
          <div className="relative z-10">
            <h2 className="text-3xl font-bold font-display text-text-primary mb-4">
              Ready to make your city better?
            </h2>
            <p className="text-text-muted font-body mb-8">
              Join thousands of citizens already making a difference.
            </p>
            <Link to="/register">
              <Button size="lg" rightIcon={<ArrowRight size={18} />}>
                Get Started — It's Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="text-sm font-bold font-display gradient-text">CivicPulse</span>
          </div>
          <p className="text-xs text-text-muted font-body">
            © 2025 CivicPulse. Built for smarter, safer cities.
          </p>
          <div className="flex items-center gap-4 text-xs text-text-muted font-body">
            <Link to="/login" className="hover:text-text-primary transition-colors">Login</Link>
            <Link to="/register" className="hover:text-text-primary transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
