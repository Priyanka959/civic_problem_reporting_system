import { formatDistanceToNow, format } from 'date-fns'
import { Category, Priority, ComplaintStatus } from '@/types'

export const formatTimeAgo = (date: string): string => {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export const formatDate = (date: string): string => {
  return format(new Date(date), 'MMM dd, yyyy')
}

export const formatDateTime = (date: string): string => {
  return format(new Date(date), 'MMM dd, yyyy • HH:mm')
}

export const formatCategory = (category: Category): string => {
  const map: Record<Category, string> = {
    [Category.ROAD]: 'Road Issue',
    [Category.WATER]: 'Water Supply',
    [Category.ELECTRICITY]: 'Electricity',
    [Category.SANITATION]: 'Sanitation',
    [Category.NOISE]: 'Noise',
    [Category.ILLEGAL_CONSTRUCTION]: 'Illegal Construction',
    [Category.STRAY_ANIMALS]: 'Stray Animals',
    [Category.PARKS]: 'Parks',
    [Category.OTHER]: 'Other',
  }
  return map[category] || category
}

export const formatPriority = (priority: Priority): string => {
  if (!priority) return 'Low'
  return priority.charAt(0).toUpperCase() + priority.slice(1)
}

export const formatStatus = (status: ComplaintStatus): string => {
  const map: Record<ComplaintStatus, string> = {
    [ComplaintStatus.PENDING]: 'Pending',
    [ComplaintStatus.ASSIGNED]: 'Assigned',
    [ComplaintStatus.IN_PROGRESS]: 'In Progress',
    [ComplaintStatus.RESOLVED]: 'Resolved',
    [ComplaintStatus.REJECTED]: 'Rejected',
  }
  return map[status] || status
}

export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '…'
}

export const formatNumber = (num: number): string => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString()
}

export const formatPercent = (value: number): string => {
  return `${Math.round(value)}%`
}

export const getInitials = (name: string): string => {
  if (!name) return 'U'
  return name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
