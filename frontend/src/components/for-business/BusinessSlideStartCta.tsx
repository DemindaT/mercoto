import { useCallback, useRef, useState, type PointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

type BusinessSlideStartCtaProps = {
  to: string
  label?: string
  hint?: string
}

const THUMB_WIDTH = 72
const COMPLETE_RATIO = 0.82

export function BusinessSlideStartCta({
  to,
  label = 'Start step 1',
  hint = 'Slide to begin',
}: BusinessSlideStartCtaProps) {
  const navigate = useNavigate()
  const trackRef = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [completed, setCompleted] = useState(false)

  const maxOffset = useCallback(() => {
    const track = trackRef.current
    if (!track) return 0
    return Math.max(0, track.clientWidth - THUMB_WIDTH - 8)
  }, [])

  const clampOffset = useCallback(
    (value: number) => Math.min(Math.max(0, value), maxOffset()),
    [maxOffset],
  )

  const offsetFromPointer = useCallback(
    (clientX: number) => {
      const track = trackRef.current
      if (!track) return 0
      const rect = track.getBoundingClientRect()
      return clampOffset(clientX - rect.left - THUMB_WIDTH / 2)
    },
    [clampOffset],
  )

  const finishSlide = useCallback(() => {
    const max = maxOffset()
    if (offset >= max * COMPLETE_RATIO) {
      setCompleted(true)
      setOffset(max)
      window.setTimeout(() => navigate(to), 180)
      return
    }
    setOffset(0)
  }, [maxOffset, navigate, offset, to])

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (completed) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    setOffset(offsetFromPointer(e.clientX))
  }

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!dragging || completed) return
    setOffset(offsetFromPointer(e.clientX))
  }

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return
    e.currentTarget.releasePointerCapture(e.pointerId)
    setDragging(false)
    finishSlide()
  }

  const onPointerCancel = () => {
    setDragging(false)
    if (!completed) setOffset(0)
  }

  return (
    <div className="flex w-full flex-col items-center">
      <div className="relative h-14 w-full max-w-[20rem] sm:max-w-[22rem]">
        <div className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-violet-600 via-violet-600 to-violet-700 p-1 shadow-xl shadow-violet-600/30 ring-1 ring-violet-400/40">
          <div
            ref={trackRef}
            className="relative h-full overflow-hidden rounded-full bg-violet-600/95"
          >
            <div
              className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-0"
              aria-hidden
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <ChevronRight
                  key={i}
                  className="fb-slide-cta-arrow h-5 w-5 shrink-0 text-white/40"
                  style={{ animationDelay: `${i * 0.1}s` }}
                  strokeWidth={2.5}
                />
              ))}
            </div>

            <span className="pointer-events-none absolute inset-y-0 left-[5rem] flex items-center text-[0.625rem] font-bold uppercase tracking-[0.14em] text-white/50 sm:left-[5.25rem] sm:text-[0.6875rem]">
              {completed ? 'Starting…' : hint}
            </span>

            <button
              type="button"
              className={`fb-slide-cta-thumb absolute bottom-1 top-1 z-10 flex w-[4.5rem] cursor-grab touch-none items-center justify-center rounded-full bg-white text-violet-600 shadow-lg outline-none ${
                dragging ? 'cursor-grabbing' : ''
              } ${completed ? 'cursor-default' : ''}`}
              style={{
                left: `${4 + offset}px`,
                transition: dragging || completed ? 'none' : 'left 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              aria-label={`${label} — slide to register your business`}
              disabled={completed}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
            >
              <ChevronRight className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <span className="fb-steps-cta-label mt-3 text-center text-sm font-bold text-violet-600">
        {label} now →
      </span>
    </div>
  )
}
