import { Menu, Presentation, BookOpen, PanelLeftClose, PanelLeftOpen } from 'lucide-react'

interface TopBarProps {
  scrollProgress: number
  presentationMode: boolean
  onTogglePresentationMode: () => void
  sidebarOpen: boolean
  onToggleSidebar: () => void
  onOpenMobileNav: () => void
}

export function TopBar({
  scrollProgress,
  presentationMode,
  onTogglePresentationMode,
  sidebarOpen,
  onToggleSidebar,
  onOpenMobileNav,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF8]/90 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="lg:hidden p-2 -ml-2 rounded-lg text-stone-600 hover:bg-stone-200/70 transition cursor-pointer"
            aria-label="開啟目錄"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onToggleSidebar}
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 -ml-1 rounded-lg text-xs font-medium text-stone-600 bg-white border border-stone-200 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
            title={sidebarOpen ? '收合左側目錄' : '展開左側目錄'}
          >
            {sidebarOpen ? (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>收合目錄</span>
              </>
            ) : (
              <>
                <PanelLeftOpen className="w-4 h-4" />
                <span>展開目錄</span>
              </>
            )}
          </button>
          <a
            href="#top"
            className="flex items-center gap-2 font-bold text-stone-900 truncate"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-stone-900 text-white text-xs font-mono shrink-0">
              LM
            </span>
            <span className="truncate text-sm sm:text-base">
              大語言模型互動式導覽
            </span>
          </a>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePresentationMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition cursor-pointer ${
              presentationMode
                ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
            }`}
            title="切換簡報講解模式（放大字體、專注主畫面）"
          >
            {presentationMode ? (
              <>
                <BookOpen className="w-4 h-4" />
                <span>一般閱讀</span>
              </>
            ) : (
              <>
                <Presentation className="w-4 h-4" />
                <span>簡報模式</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Scroll progress indicator */}
      <div className="h-[2px] w-full bg-stone-200/60">
        <div
          className="h-full bg-blue-600 transition-[width] duration-75"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
        />
      </div>
    </header>
  )
}
