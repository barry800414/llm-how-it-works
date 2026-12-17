import { useState, type ReactNode } from 'react'
import { ChevronDown, BookMarked } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface CollapsibleDetailProps {
  title: string
  defaultOpen?: boolean
  children: ReactNode
}

export function CollapsibleDetail({
  title,
  defaultOpen = false,
  children,
}: CollapsibleDetailProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/70 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-stone-100/80 transition cursor-pointer"
      >
        <div className="flex items-center gap-2.5 font-bold text-sm sm:text-base text-stone-800">
          <BookMarked className="w-4 h-4 text-blue-600 shrink-0" />
          <span>{title}</span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 sm:px-5 sm:pb-5 border-t border-stone-200/70 text-sm sm:text-base text-stone-700 leading-relaxed space-y-3 bg-white/80">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
