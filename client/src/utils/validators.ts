export const validateEmail = (email: string): string | null => {
  if (!email) return 'Email is required'
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!re.test(email)) return 'Invalid email address'
  return null
}

export const validatePassword = (password: string): string | null => {
  if (!password) return 'Password is required'
  if (password.length < 8) return 'Password must be at least 8 characters'
  return null
}

export const validateName = (name: string): string | null => {
  if (!name) return 'Name is required'
  if (name.trim().length < 2) return 'Name must be at least 2 characters'
  return null
}

export const validateTitle = (title: string): string | null => {
  if (!title) return 'Title is required'
  if (title.trim().length < 5) return 'Title must be at least 5 characters'
  if (title.trim().length > 100) return 'Title must be under 100 characters'
  return null
}

export const validateDescription = (description: string): string | null => {
  if (!description) return 'Description is required'
  if (description.trim().length < 20) return 'Description must be at least 20 characters'
  if (description.trim().length > 1000) return 'Description must be under 1000 characters'
  return null
}

export const validatePhone = (phone: string): string | null => {
  if (!phone) return null // optional
  const re = /^[+]?[\d\s\-()]{10,15}$/
  if (!re.test(phone)) return 'Invalid phone number'
  return null
}

export const validateImageFile = (file: File): string | null => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    return 'Only JPEG, PNG, WebP, or GIF images are allowed'
  }
  const maxSize = 5 * 1024 * 1024 // 5MB
  if (file.size > maxSize) {
    return 'Image must be smaller than 5MB'
  }
  return null
}
