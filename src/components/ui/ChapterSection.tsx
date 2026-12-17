import type { ReactNode } from 'react'

interface ChapterSectionProps {
  id: string
  number: string
  part: string
  title: string
  subtitle: string
  children: ReactNode
}

export function ChapterSection({
  id,
  number,
  part,
  title,
  subtitle,
  children,
}: ChapterSectionProps) {
  return (
    <section
      id={id}
      className="scroll-mt-20 py-14 sm:py-20 border-b border-stone-200/80 last:border-b-0"
    >
      <header className="mb-10 sm:mb-12">
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-wider bg-stone-900 text-white">
            CHAPTER {number}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200/70">
            {part}
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900 leading-tight">
          {title}
        </h2>
        <p className="mt-3 text-base sm:text-lg text-stone-600 leading-relaxed max-w-3xl">
          {subtitle}
        </p>
      </header>
      <div className="space-y-14 sm:space-y-16">{children}</div>
    </section>
  )
}

interface SubSectionProps {
  id: string
  label: string
  title: string
  children: ReactNode
}

export function SubSection({ id, label, title, children }: SubSectionProps) {
  return (
    <div id={id} className="scroll-mt-24 space-y-5">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-sm font-bold text-blue-600 bg-blue-50 border border-blue-200/80 px-2.5 py-0.5 rounded-md shrink-0">
          {label}
        </span>
        <h3 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">
          {title}
        </h3>
      </div>
      <div className="space-y-5 text-stone-700 leading-relaxed">{children}</div>
    </div>
  )
}
