import { Clock, Sparkles } from 'lucide-react'
import type { ChapterMeta } from '../../data/courseChapters'

export function UpcomingChapterCard({ chapter }: { chapter: ChapterMeta }) {
  return (
    <section
      id={chapter.id}
      className="scroll-mt-20 py-10 border-b border-stone-200/70 last:border-b-0"
    >
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-stone-200 text-stone-700">
              CHAPTER {chapter.number}
            </span>
            <span className="text-xs font-medium text-stone-500">
              {chapter.part}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-500 border border-stone-200">
            <Clock className="w-3.5 h-3.5" />
            待實作（逐章開發中）
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-stone-800">
          {chapter.title}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-stone-500 leading-relaxed">
          {chapter.subtitle}
        </p>

        <div className="mt-5 pt-4 border-t border-stone-200/70">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            預計包含的互動視覺化內容：
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {chapter.previewPoints.map((pt) => (
              <li
                key={pt}
                className="flex items-start gap-2 text-sm text-stone-600"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-stone-400 mt-2 shrink-0" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
