import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeftIcon, ChevronRightIcon } from '../icons'

/** How often to advance when auto-scroll is active */
const AUTO_SCROLL_INTERVAL_MS = 4500
/** Resume auto-scroll this long after the last user click / touch */
const RESUME_AFTER_INTERACTION_MS = 5000

type Props = {
  title: string
  subtitle?: string
  href?: string
  linkLabel?: string
  children: ReactNode
}

function buildLoopChildren(children: ReactNode): { items: ReactNode[]; looped: boolean } {
  const items = Children.toArray(children)
  if (items.length < 2) {
    return { items, looped: false }
  }
  const duplicated = [
    ...items.map((child, i) =>
      isValidElement(child)
        ? cloneElement(child, { key: `loop-a-${String(child.key ?? i)}` })
        : child,
    ),
    ...items.map((child, i) =>
      isValidElement(child)
        ? cloneElement(child, { key: `loop-b-${String(child.key ?? i)}` })
        : child,
    ),
  ]
  return { items: duplicated, looped: true }
}

export function HomeCarousel({ title, subtitle, href, linkLabel = 'View all', children }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  const pauseAutoRef = useRef(false)
  const isLoopResetRef = useRef(false)
  const resumeTimeoutRef = useRef<number | null>(null)
  const { items: trackChildren, looped } = buildLoopChildren(children)
  const sourceCount = Children.count(children)
  const [canScroll, setCanScroll] = useState(false)

  const pauseAutoScroll = useCallback(() => {
    pauseAutoRef.current = true
    if (resumeTimeoutRef.current) window.clearTimeout(resumeTimeoutRef.current)
    resumeTimeoutRef.current = window.setTimeout(() => {
      pauseAutoRef.current = false
      resumeTimeoutRef.current = null
    }, RESUME_AFTER_INTERACTION_MS)
  }, [])

  const getScrollStep = useCallback(() => {
    const el = trackRef.current
    if (!el) return 300
    return el.clientWidth
  }, [])

  const updateScrollState = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanScroll(el.scrollWidth - el.clientWidth > 8)
  }, [])

  const resetLoopPosition = useCallback(() => {
    const el = trackRef.current
    if (!el || !looped || isLoopResetRef.current) return
    const half = el.scrollWidth / 2
    if (el.scrollLeft >= half - 4) {
      isLoopResetRef.current = true
      el.scrollLeft -= half
      requestAnimationFrame(() => {
        isLoopResetRef.current = false
      })
    }
  }, [looped])

  /** Advance toward the right — reveal the next cards */
  const scrollNext = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const step = getScrollStep()
    const max = el.scrollWidth - el.clientWidth
    const atEnd = el.scrollLeft >= max - 8

    if (looped) {
      el.scrollBy({ left: step, behavior: 'smooth' })
    } else if (atEnd) {
      el.scrollTo({ left: 0, behavior: 'smooth' })
    } else {
      el.scrollBy({ left: step, behavior: 'smooth' })
    }
  }, [getScrollStep, looped])

  const handleTrackScroll = useCallback(() => {
    if (!isLoopResetRef.current) {
      resetLoopPosition()
    }
    updateScrollState()
  }, [resetLoopPosition, updateScrollState])

  useEffect(() => {
    updateScrollState()
    const el = trackRef.current
    if (!el) return
    const ro = new ResizeObserver(updateScrollState)
    ro.observe(el)
    window.addEventListener('resize', updateScrollState)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', updateScrollState)
    }
  }, [updateScrollState, trackChildren])

  useEffect(() => {
    return () => {
      if (resumeTimeoutRef.current) window.clearTimeout(resumeTimeoutRef.current)
    }
  }, [])

  const scrollByPage = useCallback(
    (dir: 1 | -1) => {
      const el = trackRef.current
      if (!el) return
      pauseAutoScroll()
      const step = getScrollStep()
      const max = el.scrollWidth - el.clientWidth
      const target = el.scrollLeft + dir * step

      if (dir === 1 && target >= max - 4) {
        if (looped) {
          el.scrollBy({ left: step, behavior: 'smooth' })
        } else {
          el.scrollTo({ left: 0, behavior: 'smooth' })
        }
      } else if (dir === -1 && target <= 0) {
        el.scrollTo({ left: max, behavior: 'smooth' })
      } else {
        el.scrollBy({ left: dir * step, behavior: 'smooth' })
      }
    },
    [pauseAutoScroll, getScrollStep, looped],
  )

  useEffect(() => {
    if (sourceCount < 2) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktop = window.matchMedia('(min-width: 768px)')
    if (reducedMotion.matches) return

    const id = window.setInterval(() => {
      if (!desktop.matches || pauseAutoRef.current) return
      scrollNext()
    }, AUTO_SCROLL_INTERVAL_MS)

    return () => window.clearInterval(id)
  }, [sourceCount, scrollNext])

  const handleUserInteraction = useCallback(() => {
    pauseAutoScroll()
  }, [pauseAutoScroll])

  return (
    <section className="relative">
      <div className="home-carousel-head mb-3 flex items-end justify-between gap-3 sm:mb-5 sm:gap-4">
        <div>
          <h2 className="home-section-title text-base font-bold tracking-tight text-brand-black sm:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-brand-gray-500 sm:mt-1 sm:text-sm">{subtitle}</p>
          )}
        </div>
        {href && (
          <Link
            to={href}
            className="shrink-0 text-xs font-semibold text-brand-primary hover:text-brand-accent sm:text-sm"
          >
            {linkLabel} →
          </Link>
        )}
      </div>

      <div
        className="home-carousel relative"
        onClickCapture={handleUserInteraction}
        onPointerDownCapture={handleUserInteraction}
      >
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="home-carousel-track hide-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth pb-1"
        >
          {trackChildren}
        </div>

        {canScroll && (
          <>
            <button
              type="button"
              aria-label="Previous cards"
              onClick={() => scrollByPage(-1)}
              className="home-carousel-arrow home-carousel-arrow--left glass-fab hidden md:flex"
            >
              <ChevronLeftIcon className="h-4 w-4 text-brand-gray-700 sm:h-5 sm:w-5" />
            </button>
            <button
              type="button"
              aria-label="Next cards"
              onClick={() => scrollByPage(1)}
              className="home-carousel-arrow home-carousel-arrow--right glass-fab hidden md:flex"
            >
              <ChevronRightIcon className="h-4 w-4 text-brand-gray-700 sm:h-5 sm:w-5" />
            </button>
          </>
        )}
      </div>
    </section>
  )
}
