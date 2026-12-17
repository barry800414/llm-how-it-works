import type { ReactNode } from 'react'
import { Lightbulb, Compass, KeyRound, Bookmark } from 'lucide-react'

type CalloutVariant = 'intuition' | 'foreshadow' | 'key' | 'analogy'

interface CalloutProps {
  variant?: CalloutVariant
  title: string
  children: ReactNode
}

const STYLES: Record<
  CalloutVariant,
  { container: string; titleColor: string; icon: typeof Lightbulb }
> = {
  intuition: {
    container: 'bg-blue-50/70 border-blue-200 text-stone-700',
    titleColor: 'text-blue-900',
    icon: Lightbulb,
  },
  foreshadow: {
    container: 'bg-violet-50/70 border-violet-200 text-stone-700',
    titleColor: 'text-violet-900',
    icon: Compass,
  },
  key: {
    container: 'bg-amber-50/70 border-amber-200 text-stone-700',
    titleColor: 'text-amber-900',
    icon: KeyRound,
  },
  analogy: {
    container: 'bg-emerald-50/70 border-emerald-200 text-stone-700',
    titleColor: 'text-emerald-900',
    icon: Bookmark,
  },
}

export function Callout({ variant = 'intuition', title, children }: CalloutProps) {
  const { container, titleColor, icon: Icon } = STYLES[variant]
  return (
    <div className={`rounded-xl border p-4 sm:p-5 flex gap-3.5 ${container}`}>
      <div className={`mt-0.5 shrink-0 ${titleColor}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="space-y-1 text-sm sm:text-base leading-relaxed">
        <div className={`font-bold ${titleColor}`}>{title}</div>
        <div>{children}</div>
      </div>
    </div>
  )
}
