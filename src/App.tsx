import { useState, useEffect } from 'react'
import { TopBar } from './components/layout/TopBar'
import { SidebarNav } from './components/layout/SidebarNav'
import { HeroSection } from './components/layout/HeroSection'
import { UpcomingChapterCard } from './components/layout/UpcomingChapterCard'
import { Chapter1 } from './chapters/Chapter1/Chapter1'
import { Chapter2 } from './chapters/Chapter2/Chapter2'
import { Chapter3 } from './chapters/Chapter3/Chapter3'
import { Chapter4 } from './chapters/Chapter4/Chapter4'
import { COURSE_CHAPTERS } from './data/courseChapters'

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeId, setActiveId] = useState('ch-1')
  const [presentationMode, setPresentationMode] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Track vertical scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - doc.clientHeight
      if (scrollable <= 0) {
        setScrollProgress(0)
        return
      }
      setScrollProgress((window.scrollY / scrollable) * 100)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Track active section / subsection in viewport
  useEffect(() => {
    const ids: string[] = []
    for (const ch of COURSE_CHAPTERS) {
      ids.push(ch.id)
      if (ch.subsections) {
        for (const sub of ch.subsections) ids.push(sub.id)
      }
    }

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length > 0) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        rootMargin: '-15% 0px -65% 0px',
        threshold: 0,
      }
    )

    for (const el of elements) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Apply root font scaling when Presentation Mode is toggled
  useEffect(() => {
    const root = document.documentElement
    if (presentationMode) {
      root.classList.add('presentation-root')
    } else {
      root.classList.remove('presentation-root')
    }
    return () => root.classList.remove('presentation-root')
  }, [presentationMode])

  const handleTogglePresentationMode = () => {
    setPresentationMode((prev) => {
      const next = !prev
      setSidebarOpen(!next)
      return next
    })
  }

  const upcomingChapters = COURSE_CHAPTERS.filter((c) => c.status === 'upcoming')

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        scrollProgress={scrollProgress}
        presentationMode={presentationMode}
        onTogglePresentationMode={handleTogglePresentationMode}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onOpenMobileNav={() => setMobileNavOpen(true)}
      />

      <div className="flex-1 max-w-[1480px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex gap-8">
        {sidebarOpen && (
          <SidebarNav
            activeId={activeId}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
          />
        )}

        {/* Mobile nav drawer still works even when desktop sidebar is hidden */}
        {!sidebarOpen && mobileNavOpen && (
          <SidebarNav
            activeId={activeId}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
          />
        )}

        <main
          className={`flex-1 min-w-0 pb-24 ${
            sidebarOpen ? 'max-w-5xl' : 'max-w-5xl mx-auto'
          }`}
        >
          <HeroSection />

          {/* Chapters 1 - 4: Fully interactive */}
          <Chapter1 />
          <Chapter2 />
          <Chapter3 />
          <Chapter4 />

          {/* Chapters 5-8: Structured roadmap cards to be built step-by-step */}
          <div className="pt-4">
            {upcomingChapters.map((chapter) => (
              <UpcomingChapterCard key={chapter.id} chapter={chapter} />
            ))}
          </div>

          <footer className="mt-16 pt-8 border-t border-stone-200 text-xs sm:text-sm text-stone-400 flex flex-wrap items-center justify-between gap-2">
            <span>大語言模型互動式導覽 · Static Site Build</span>
            <span>
              部分硬體與分散式概念參考{' '}
              <a
                href="https://jax-ml.github.io/scaling-book/"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-stone-600"
              >
                How to Scale Your Model (JAX Scaling Book)
              </a>
            </span>
          </footer>
        </main>
      </div>
    </div>
  )
}
