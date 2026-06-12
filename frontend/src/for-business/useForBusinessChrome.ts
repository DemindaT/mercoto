import { useEffect, useState } from 'react'

const COVER_ID = 'for-business-cover'

export function useForBusinessChrome(enabled: boolean) {
  const [pastCover, setPastCover] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeSection, setActiveSection] = useState('features')

  useEffect(() => {
    if (!enabled) return

    const onScroll = () => {
      const cover = document.getElementById(COVER_ID)
      const coverBottom = cover
        ? cover.getBoundingClientRect().top + window.scrollY + cover.offsetHeight
        : 520
      setPastCover(window.scrollY > coverBottom - 72)

      const doc = document.documentElement
      const max = doc.scrollHeight - doc.clientHeight
      setScrollProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [enabled])

  useEffect(() => {
    if (!enabled) return

    const sections = ['platform', 'industries', 'marketplace', 'pricing', 'faq']
    const nodes = sections
      .map((id) => document.getElementById(id))
      .filter((n): n is HTMLElement => Boolean(n))

    if (nodes.length === 0) return

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActiveSection(visible.target.id)
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.2, 0.5] },
    )

    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [enabled])

  return { pastCover, scrollProgress, activeSection, setActiveSection }
}

export function usePointerGlow(enabled: boolean) {
  const [pos, setPos] = useState({ x: 50, y: 40 })

  useEffect(() => {
    if (!enabled) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const onMove = (e: MouseEvent) => {
      const cover = document.getElementById(COVER_ID)
      if (!cover) return
      const rect = cover.getBoundingClientRect()
      if (e.clientY > rect.bottom || e.clientY < rect.top) return
      const x = ((e.clientX - rect.left) / rect.width) * 100
      const y = ((e.clientY - rect.top) / rect.height) * 100
      setPos({ x, y })
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [enabled])

  return pos
}
