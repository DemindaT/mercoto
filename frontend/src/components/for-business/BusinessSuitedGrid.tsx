import { Link } from 'react-router-dom'
import type { SuitedForBusiness } from '../../data/forBusinessContent'

type Props = {
  items: readonly SuitedForBusiness[]
}

export function BusinessSuitedGrid({ items }: Props) {
  return (
    <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-slate-100 shadow-sm shadow-violet-600/5 transition-all hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-600/10"
        >
          <img
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            src={item.image}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/25 to-transparent transition-colors group-hover:from-violet-900/90" />
          <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
            <h3 className="text-sm font-bold text-white sm:text-base">{item.title}</h3>
            <p className="mt-0.5 text-xs text-white/80">{item.description}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
