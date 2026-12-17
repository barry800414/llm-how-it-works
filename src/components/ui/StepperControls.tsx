import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react'

interface StepperControlsProps {
  currentStep: number
  totalSteps: number
  isPlaying: boolean
  onTogglePlay: () => void
  onPrev: () => void
  onNext: () => void
  onReset: () => void
  onJumpTo?: (step: number) => void
  stepLabel?: string
}

export function StepperControls({
  currentStep,
  totalSteps,
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  onReset,
  onJumpTo,
  stepLabel,
}: StepperControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-stone-100/90 border border-stone-200/80">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onReset}
          title="重設"
          className="p-2 rounded-lg text-stone-600 hover:bg-white hover:text-stone-900 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onPrev}
          disabled={currentStep <= 0}
          title="上一步"
          className="p-2 rounded-lg text-stone-600 hover:bg-white hover:text-stone-900 disabled:opacity-35 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <SkipBack className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition shadow-xs cursor-pointer"
        >
          {isPlaying ? (
            <>
              <Pause className="w-4 h-4" /> 暫停
            </>
          ) : (
            <>
              <Play className="w-4 h-4" /> 播放
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={currentStep >= totalSteps - 1}
          title="下一步"
          className="p-2 rounded-lg text-stone-600 hover:bg-white hover:text-stone-900 disabled:opacity-35 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        {stepLabel && (
          <span className="text-xs sm:text-sm font-medium text-stone-600">
            {stepLabel}
          </span>
        )}
        <div className="flex items-center gap-1">
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onJumpTo?.(idx)}
              aria-label={`跳至第 ${idx + 1} 步`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentStep
                  ? 'w-6 bg-blue-600'
                  : idx < currentStep
                    ? 'w-2 bg-blue-300'
                    : 'w-2 bg-stone-300 hover:bg-stone-400'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
