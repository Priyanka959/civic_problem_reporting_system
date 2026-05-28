import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, ImageIcon, AlertCircle } from 'lucide-react'
import clsx from 'clsx'
import { validateImageFile } from '@/utils/validators'

interface ImageUploadProps {
  value: File | null
  onChange: (file: File | null) => void
  error?: string | null
}

const ImageUpload = ({ value, onChange, error }: ImageUploadProps) => {
  const [preview, setPreview] = useState<string | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]
      if (!file) return

      const validationError = validateImageFile(file)
      if (validationError) {
        setLocalError(validationError)
        return
      }

      setLocalError(null)
      onChange(file)
      const reader = new FileReader()
      reader.onload = () => setPreview(reader.result as string)
      reader.readAsDataURL(file)
    },
    [onChange]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif'] },
    maxFiles: 1,
  })

  const removeImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(null)
    setPreview(null)
    setLocalError(null)
  }

  const displayError = error || localError

  return (
    <div className="space-y-2">
      <AnimatePresence mode="wait">
        {preview && value ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative rounded-2xl overflow-hidden border border-white/[0.08] group"
          >
            <img
              src={preview}
              alt="Preview"
              className="w-full h-48 object-cover"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                onClick={removeImage}
                type="button"
                className="bg-danger/90 text-white rounded-xl px-4 py-2 text-sm font-medium font-body flex items-center gap-2"
              >
                <X size={14} />
                Remove Image
              </button>
            </div>
            <div className="absolute bottom-2 left-2 right-2">
              <div className="glass px-3 py-1.5 rounded-xl text-xs text-text-muted font-body flex items-center gap-2">
                <ImageIcon size={12} />
                {value.name} · {(value.size / 1024).toFixed(0)}KB
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              {...getRootProps()}
              className={clsx(
                'relative rounded-2xl border-2 border-dashed p-8 cursor-pointer transition-all duration-200',
                'flex flex-col items-center justify-center gap-3 text-center min-h-[160px]',
                isDragActive
                  ? 'border-primary/60 bg-primary/5'
                  : displayError
                  ? 'border-danger/40 bg-danger/5'
                  : 'border-white/[0.08] hover:border-white/20 hover:bg-white/[0.03]'
              )}
            >
              <input {...getInputProps()} />
              <motion.div
                animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
                className={clsx(
                  'w-12 h-12 rounded-2xl flex items-center justify-center',
                  isDragActive ? 'bg-primary/20 text-primary' : 'bg-white/5 text-text-muted'
                )}
              >
                <Upload size={22} />
              </motion.div>
              <div>
                <p className="text-sm font-medium text-text-primary font-body">
                  {isDragActive ? 'Drop your image here' : 'Drag & drop or click to upload'}
                </p>
                <p className="text-xs text-text-muted font-body mt-1">
                  JPEG, PNG, WebP or GIF · Max 5MB
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {displayError && (
          <motion.div
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            className="flex items-center gap-2 text-xs text-danger font-body"
          >
            <AlertCircle size={12} />
            {displayError}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ImageUpload
