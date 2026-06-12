import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SERVICE_CATEGORIES } from '../../data/home'

function CategoryButton({
  cat,
  active,
  onClick,
}: {
  cat: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={`service-btn shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all sm:px-5 sm:py-2 sm:text-sm ${
        active
          ? 'active border-brand-primary bg-brand-primary text-white'
          : 'glass glass-elevated text-brand-gray-700 hover:text-brand-primary'
      }`}
      onClick={onClick}
    >
      {cat}
    </button>
  )
}

export function CategoryMarquee() {
  const navigate = useNavigate()
  const [active, setActive] = useState<Set<string>>(new Set())

  const toggle = (cat: string) => {
    setActive((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  const searchCategory = (cat: string) => {
    const params = new URLSearchParams({ category: cat.toLowerCase() })
    navigate(`/search?${params.toString()}`)
  }

  const handleClick = (cat: string) => {
    toggle(cat)
    searchCategory(cat)
  }

  const renderGroup = (keyPrefix: string, duplicate?: boolean) => (
    <div className="flex shrink-0 gap-3" aria-hidden={duplicate || undefined}>
      {SERVICE_CATEGORIES.map((cat) => (
        <CategoryButton
          key={`${keyPrefix}-${cat}`}
          cat={cat}
          active={active.has(cat)}
          onClick={() => handleClick(cat)}
        />
      ))}
    </div>
  )

  return (
    <div className="category-marquee category-marquee-wrap mx-auto mb-4 w-full max-w-4xl px-1 pt-2 pb-1 sm:mb-6 sm:px-2 sm:pt-4 sm:pb-2">
      <div className="marquee-wrapper relative">
        <div className="marquee-container flex w-max gap-3">
          {renderGroup('a')}
          {renderGroup('b', true)}
        </div>
      </div>
    </div>
  )
}
