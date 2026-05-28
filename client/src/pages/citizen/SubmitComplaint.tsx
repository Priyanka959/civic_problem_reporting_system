import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageWrapper from '@/components/layout/PageWrapper'
import ComplaintForm from '@/components/complaint/ComplaintForm'

const SubmitComplaint = () => {
  return (
    <PageWrapper>
      <div className="max-w-xl mx-auto">
        <div className="flex items-center gap-3 mb-7">
          <Link
            to="/citizen"
            className="w-8 h-8 rounded-xl glass flex items-center justify-center text-text-muted hover:text-text-primary transition-colors border border-white/[0.08]"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <motion.h1
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xl font-bold font-display text-text-primary"
            >
              Submit a Complaint
            </motion.h1>
            <p className="text-xs text-text-muted font-body">
              Help improve your city by reporting civic issues
            </p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6 border border-white/[0.08]"
        >
          <ComplaintForm />
        </motion.div>
      </div>
    </PageWrapper>
  )
}

export default SubmitComplaint
