import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'

interface InteractiveCardProps {
  title?: string
  subtitle?: string
  badge?: string
  onReset?: () => void
  resetLabel?: string
  headerActions?: ReactNode
  children: ReactNode
}

export function InteractiveCard({
  onReset,
  resetLabel = '重設',
  headerActions,
  children,
}: InteractiveCardProps) {
  return (
    <div className="rounded-2xl bg-white border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-5 sm:p-6 relative">
        {(onReset || headerActions) && (
          <div className="flex items-center justify-end gap-2 mb-4">
            {headerActions}
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 bg-stone-50 border border-stone-200 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {resetLabel}
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
