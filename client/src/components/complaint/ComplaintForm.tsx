import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle,
  ChevronRight, ChevronLeft, Sparkles
} from 'lucide-react'
import clsx from 'clsx'
import { complaintApi } from '@/api/complaintApi'
import { useComplaintStore } from '@/store/complaintStore'
import { Location, AIPrediction, Priority, Category } from '@/types'
import Button from '@/components/ui/Button'
import Input, { Textarea } from '@/components/ui/Input'
import ImageUpload from './ImageUpload'
import MapPicker from '@/components/map/MapPicker'
import Badge from '@/components/ui/Badge'
import { useToast } from '@/hooks/useToast'
import { validateTitle, validateDescription } from '@/utils/validators'

const STEPS = ['Details', 'Image', 'Location', 'Review']

const priorityColors: Record<Priority, string> = {
  [Priority.CRITICAL]: 'text-danger',
  [Priority.HIGH]: 'text-orange-400',
  [Priority.MEDIUM]: 'text-primary',
  [Priority.LOW]: 'text-text-muted',
}

const ComplaintForm = () => {
  const navigate = useNavigate()
  const { addComplaint } = useComplaintStore()
  const { show } = useToast()

  const [step, setStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [aiPrediction, setAiPrediction] = useState<AIPrediction | null>(null)

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<Category>(Category.ROAD)
  const [image, setImage] = useState<File | null>(null)
  const [location, setLocation] = useState<Partial<Location> | null>(null)

  // Errors
  const [errors, setErrors] = useState<{ title?: string; description?: string; location?: string }>({})

  const validateStep = () => {
    if (step === 0) {
      const titleErr = validateTitle(title)
      const descErr = validateDescription(description)
      if (titleErr || descErr) {
        setErrors({ title: titleErr || undefined, description: descErr || undefined })
        return false
      }
    }
    if (step === 2 && !location?.coordinates) {
      setErrors({ location: 'Please select a location on the map' })
      return false
    }
    setErrors({})
    return true
  }

  const handleNext = () => {
    if (validateStep()) setStep((s) => Math.min(s + 1, 3))
  }

  const handleBack = () => {
    setErrors({})
    setStep((s) => Math.max(s - 1, 0))
  }

  const handleSubmit = async () => {
    if (!location?.coordinates) {
      show('Please select a location', 'error')
      setStep(2)
      return
    }

    setIsSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('title', title)
      formData.append('description', description)
      formData.append('category', category)
      formData.append('location[type]', 'Point')
      formData.append('location[coordinates][0]', String(location.coordinates[0]))
      formData.append('location[coordinates][1]', String(location.coordinates[1]))
      formData.append('location[address]', location.address || '')
      if (image) formData.append('images', image)

      const res = await complaintApi.create(formData)
      addComplaint(res.complaint)
      setAiPrediction(res.aiPrediction || null)
      setSubmitted(true)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to submit complaint'
      show(msg, 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted && aiPrediction) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6"
      >
        {/* Success header */}
        <div className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
            className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto"
          >
            <CheckCircle size={32} className="text-success" />
          </motion.div>
          <div>
            <h2 className="text-xl font-bold font-display text-text-primary">Complaint Submitted!</h2>
            <p className="text-sm text-text-muted font-body mt-1">
              Our AI has analyzed your complaint
            </p>
          </div>
        </div>

        {/* AI Prediction Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-5 border border-white/[0.08] space-y-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} className="text-accent" />
            <span className="text-sm font-semibold font-display text-accent">AI Analysis Result</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-text-muted font-body mb-1.5">Category Detected</p>
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Badge type="category" value={aiPrediction.category} />
              </motion.div>
            </div>
            <div>
              <p className="text-xs text-text-muted font-body mb-1.5">Priority Level</p>
              <motion.div
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.45 }}
              >
                <Badge type="priority" value={aiPrediction.priority} />
              </motion.div>
            </div>
          </div>

          {/* Confidence bar */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-xs text-text-muted font-body">Confidence</p>
              <p className={clsx('text-sm font-semibold font-display', priorityColors[aiPrediction.priority])}>
                {Math.round(aiPrediction.confidence * 100)}%
              </p>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${aiPrediction.confidence * 100}%` }}
                transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
              />
            </div>
          </div>

          {aiPrediction.reasoning && (
            <div className="bg-white/[0.03] rounded-xl p-3 border border-white/[0.06]">
              <p className="text-xs text-text-muted font-body leading-relaxed">{aiPrediction.reasoning}</p>
            </div>
          )}
        </motion.div>

        <div className="flex gap-3">
          <Button variant="ghost" fullWidth onClick={() => navigate('/citizen')}>
            View All Complaints
          </Button>
          <Button fullWidth onClick={() => navigate('/citizen')}>
            Go to Dashboard
          </Button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={clsx(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold font-display transition-all duration-300',
                i < step ? 'bg-primary text-white' : i === step ? 'bg-primary/20 text-primary ring-2 ring-primary/40' : 'bg-white/5 text-text-muted'
              )}>
                {i < step ? <CheckCircle size={14} /> : i + 1}
              </div>
              <span className={clsx('text-xs font-body hidden sm:block', i === step ? 'text-text-primary' : 'text-text-muted')}>
                {s}
              </span>
              {i < STEPS.length - 1 && (
                <div className={clsx('h-px flex-1 mx-2 min-w-[20px]', i < step ? 'bg-primary/50' : 'bg-white/[0.06]')} />
              )}
            </div>
          ))}
        </div>
        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
          />
        </div>
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          className="space-y-4 min-h-[280px]"
        >
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold font-display text-text-primary mb-0.5">
                  Describe the Issue
                </h3>
                <p className="text-xs text-text-muted font-body">
                  Give a clear, concise title and description
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary font-body">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full h-10 bg-white/5 border border-white/[0.08] rounded-xl px-3 text-sm font-body text-text-primary outline-none focus:border-primary/50 focus:bg-white/[0.07] focus:ring-1 focus:ring-primary/20 transition-all"
                >
                  {Object.values(Category).map((cat) => (
                    <option key={cat} value={cat} className="bg-background text-text-primary">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Title"
                placeholder="e.g. Large pothole on MG Road near bus stop"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                error={errors.title}
              />
              <div className="space-y-1.5">
                <Textarea
                  label="Description"
                  placeholder="Describe the issue in detail — what it looks like, how long it's been there, any hazards..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  error={errors.description}
                  rows={5}
                />
                <p className="text-xs text-text-muted font-body text-right">
                  {description.length}/1000
                </p>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold font-display text-text-primary mb-0.5">
                  Attach an Image
                </h3>
                <p className="text-xs text-text-muted font-body">
                  Optional — a photo helps officers understand the issue faster
                </p>
              </div>
              <ImageUpload value={image} onChange={setImage} />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold font-display text-text-primary mb-0.5">
                  Pin the Location
                </h3>
                <p className="text-xs text-text-muted font-body">
                  Click the map to drop a pin at the exact location
                </p>
              </div>
              <MapPicker value={location} onChange={setLocation} />
              {errors.location && (
                <p className="text-xs text-danger font-body">{errors.location}</p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold font-display text-text-primary mb-0.5">
                  Review & Submit
                </h3>
                <p className="text-xs text-text-muted font-body">
                  Double-check your complaint before submitting
                </p>
              </div>
              <div className="space-y-3 bg-white/[0.03] rounded-2xl p-4 border border-white/[0.06]">
                <div>
                  <p className="text-xs text-text-muted font-body">Title</p>
                  <p className="text-sm font-medium text-text-primary font-body">{title}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted font-body">Description</p>
                  <p className="text-sm text-text-primary font-body leading-relaxed line-clamp-3">{description}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-text-muted font-body">Image</p>
                    <p className="text-sm text-text-primary font-body">{image ? image.name : 'None'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted font-body">Location</p>
                    <p className="text-sm text-text-primary font-body">
                      {location?.address ? location.address.slice(0, 60) + '…' : 'Not selected'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-accent/5 rounded-xl px-3 py-2.5 border border-accent/15">
                <Sparkles size={14} className="text-accent shrink-0" />
                <p className="text-xs text-text-muted font-body">
                  Our AI will automatically classify your complaint after submission
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
        <Button
          variant="ghost"
          onClick={handleBack}
          disabled={step === 0}
          leftIcon={<ChevronLeft size={16} />}
        >
          Back
        </Button>
        {step < 3 ? (
          <Button onClick={handleNext} rightIcon={<ChevronRight size={16} />}>
            Continue
          </Button>
        ) : (
          <Button onClick={handleSubmit} loading={isSubmitting}>
            Submit Complaint
          </Button>
        )}
      </div>
    </div>
  )
}

export default ComplaintForm
