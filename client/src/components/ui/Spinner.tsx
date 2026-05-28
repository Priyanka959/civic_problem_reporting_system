import clsx from 'clsx'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-[3px]',
}

const Spinner = ({ size = 'md', className }: SpinnerProps) => {
  return (
    <div
      className={clsx(
        'rounded-full border-primary/20 border-t-primary animate-spin',
        sizeMap[size],
        className
      )}
    />
  )
}

export const SkeletonCard = () => (
  <div className="glass p-5 rounded-2xl space-y-3 overflow-hidden">
    <div className="flex items-start justify-between">
      <div className="space-y-2 flex-1">
        <div className="h-4 w-3/4 rounded-lg shimmer-bg" />
        <div className="h-3 w-1/2 rounded-lg shimmer-bg" />
      </div>
      <div className="h-6 w-16 rounded-full shimmer-bg ml-4" />
    </div>
    <div className="space-y-1.5">
      <div className="h-3 w-full rounded-lg shimmer-bg" />
      <div className="h-3 w-5/6 rounded-lg shimmer-bg" />
    </div>
    <div className="flex items-center gap-2 pt-1">
      <div className="h-3 w-24 rounded-lg shimmer-bg" />
      <div className="h-3 w-16 rounded-lg shimmer-bg ml-auto" />
    </div>
  </div>
)

export const SkeletonTable = () => (
  <div className="space-y-2">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="glass p-4 rounded-xl flex items-center gap-4">
        <div className="h-4 w-8 rounded shimmer-bg" />
        <div className="h-4 flex-1 rounded shimmer-bg" />
        <div className="h-4 w-24 rounded shimmer-bg" />
        <div className="h-6 w-20 rounded-full shimmer-bg" />
        <div className="h-4 w-28 rounded shimmer-bg" />
      </div>
    ))}
  </div>
)

export const SkeletonMetric = () => (
  <div className="glass p-5 rounded-2xl space-y-3">
    <div className="flex items-center justify-between">
      <div className="h-3 w-24 rounded-lg shimmer-bg" />
      <div className="h-8 w-8 rounded-xl shimmer-bg" />
    </div>
    <div className="h-8 w-20 rounded-lg shimmer-bg" />
    <div className="h-3 w-32 rounded-lg shimmer-bg" />
  </div>
)

export default Spinner
