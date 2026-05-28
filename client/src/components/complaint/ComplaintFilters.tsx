import { Search, X } from 'lucide-react'
import clsx from 'clsx'
import { ComplaintFilters as FiltersType, ComplaintStatus, Category, Priority } from '@/types'
import Input from '@/components/ui/Input'

interface ComplaintFiltersProps {
  filters: FiltersType
  onChange: (filters: Partial<FiltersType>) => void
  onReset: () => void
}

const statusOptions = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending', value: ComplaintStatus.PENDING },
  { label: 'Assigned', value: ComplaintStatus.ASSIGNED },
  { label: 'In Progress', value: ComplaintStatus.IN_PROGRESS },
  { label: 'Resolved', value: ComplaintStatus.RESOLVED },
  { label: 'Rejected', value: ComplaintStatus.REJECTED },
]

const categoryOptions = [
  { label: 'All Categories', value: '' },
  { label: 'Road', value: Category.ROAD },
  { label: 'Water', value: Category.WATER },
  { label: 'Electricity', value: Category.ELECTRICITY },
  { label: 'Sanitation', value: Category.SANITATION },
  { label: 'Noise', value: Category.NOISE },
  { label: 'Illegal Construction', value: Category.ILLEGAL_CONSTRUCTION },
  { label: 'Stray Animals', value: Category.STRAY_ANIMALS },
  { label: 'Parks', value: Category.PARKS },
  { label: 'Other', value: Category.OTHER },
]

const priorityOptions = [
  { label: 'All Priorities', value: '' },
  { label: 'Critical', value: Priority.CRITICAL },
  { label: 'High', value: Priority.HIGH },
  { label: 'Medium', value: Priority.MEDIUM },
  { label: 'Low', value: Priority.LOW },
]

const selectClass = clsx(
  'h-9 bg-white/5 border border-white/[0.08] rounded-xl px-3 pr-8 text-sm font-body',
  'text-text-primary outline-none transition-all duration-200 appearance-none cursor-pointer',
  'focus:border-primary/50 focus:ring-1 focus:ring-primary/20'
)

const ComplaintFilters = ({ filters, onChange, onReset }: ComplaintFiltersProps) => {
  const hasActiveFilters =
    filters.status || filters.category || filters.priority || filters.search

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-[200px] max-w-xs">
        <Input
          placeholder="Search complaints..."
          value={filters.search || ''}
          onChange={(e) => onChange({ search: e.target.value })}
          leftIcon={<Search size={15} />}
        />
      </div>

      <div className="relative">
        <select
          value={filters.status || ''}
          onChange={(e) => onChange({ status: e.target.value as ComplaintStatus | '' })}
          className={selectClass}
        >
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value} className="bg-surface">
              {o.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-text-muted">▾</span>
      </div>

      <div className="relative">
        <select
          value={filters.category || ''}
          onChange={(e) => onChange({ category: e.target.value as Category | '' })}
          className={selectClass}
        >
          {categoryOptions.map((o) => (
            <option key={o.value} value={o.value} className="bg-surface">
              {o.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-text-muted">▾</span>
      </div>

      <div className="relative">
        <select
          value={filters.priority || ''}
          onChange={(e) => onChange({ priority: e.target.value as Priority | '' })}
          className={selectClass}
        >
          {priorityOptions.map((o) => (
            <option key={o.value} value={o.value} className="bg-surface">
              {o.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-text-muted">▾</span>
      </div>

      {hasActiveFilters && (
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 h-9 px-3 rounded-xl text-sm font-body text-text-muted hover:text-danger hover:bg-danger/10 transition-all duration-200 border border-white/[0.08]"
        >
          <X size={14} />
          Clear
        </button>
      )}
    </div>
  )
}

export default ComplaintFilters
