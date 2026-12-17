import { X, CheckCircle2, Clock } from 'lucide-react'
import { COURSE_CHAPTERS } from '../../data/courseChapters'

interface SidebarNavProps {
  activeId: string
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function SidebarNav({
  activeId,
  mobileOpen,
  onCloseMobile,
}: SidebarNavProps) {
  const parts = Array.from(new Set(COURSE_CHAPTERS.map((c) => c.part)))

  const navContent = (
    <nav className="space-y-6 pb-10">
      {parts.map((part) => {
        const chaptersInPart = COURSE_CHAPTERS.filter((c) => c.part === part)
        return (
          <div key={part}>
            <div className="px-3 mb-2 text-[11px] font-bold tracking-wider uppercase text-stone-400">
              {part}
            </div>
            <ul className="space-y-1">
              {chaptersInPart.map((ch) => {
                const isActiveChapter =
                  activeId === ch.id ||
                  ch.subsections?.some((s) => s.id === activeId)
                return (
                  <li key={ch.id}>
                    <a
                      href={`#${ch.id}`}
                      onClick={onCloseMobile}
                      className={`group flex items-start gap-2.5 px-3 py-2 rounded-lg text-sm transition ${
                        isActiveChapter
                          ? 'bg-blue-50 text-blue-700 font-semibold'
                          : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                      }`}
                    >
                      <span
                        className={`font-mono text-xs mt-0.5 shrink-0 ${
                          isActiveChapter
                            ? 'text-blue-600 font-bold'
                            : 'text-stone-400'
                        }`}
                      >
                        {ch.number}
                      </span>
                      <span className="flex-1 leading-snug">{ch.shortTitle}</span>
                      <span className="mt-0.5 shrink-0">
                        {ch.status === 'ready' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-stone-300" />
                        )}
                      </span>
                    </a>

                    {ch.subsections && (
                      <ul className="mt-1 ml-7 pl-2.5 border-l border-stone-200 space-y-0.5">
                        {ch.subsections.map((sub) => {
                          const isSubActive = activeId === sub.id
                          return (
                            <li key={sub.id}>
                              <a
                                href={`#${sub.id}`}
                                onClick={onCloseMobile}
                                className={`block px-2 py-1 rounded-md text-xs transition ${
                                  isSubActive
                                    ? 'text-blue-700 bg-blue-50/80 font-semibold'
                                    : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100/80'
                                }`}
                              >
                                <span className="font-mono text-[11px] mr-1.5 opacity-70">
                                  {sub.label}
                                </span>
                                {sub.title}
                              </a>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </nav>
  )

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:block w-68 shrink-0">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
          {navContent}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-[#FAFAF8] h-full shadow-2xl flex flex-col">
            <div className="px-4 h-14 border-b border-stone-200 flex items-center justify-between">
              <span className="font-bold text-stone-900 text-sm">課程目錄</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-200/70"
                aria-label="關閉目錄"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{navContent}</div>
          </div>
        </div>
      )}
    </>
  )
}
