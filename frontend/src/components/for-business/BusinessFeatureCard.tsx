import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { PlatformFeature } from '../../data/forBusinessContent'

type Props = {
  feature: PlatformFeature
}

export function BusinessFeatureCard({ feature }: Props) {
  return (
    <article
      id={feature.id}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-100 bg-white transition-shadow hover:shadow-xl hover:shadow-violet-600/5 sm:rounded-2xl"
    >
      <div className="h-0.5 bg-gradient-to-r from-violet-600 to-violet-400" />
      <div className="aspect-[5/4] overflow-hidden bg-slate-100 sm:aspect-[16/10]">
        <img
          alt={feature.imageAlt}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          src={feature.image}
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-5 lg:p-6">
        <h3 className="text-sm font-bold leading-snug text-slate-900 sm:text-base lg:text-lg">
          {feature.title}
        </h3>
        <p className="mt-1.5 line-clamp-4 text-xs leading-relaxed text-slate-500 sm:mt-2 sm:line-clamp-none sm:text-sm">
          {feature.summary}
        </p>
        <ul className="mt-3 hidden flex-1 space-y-1.5 sm:mt-4 sm:block sm:space-y-2">
          {feature.highlights.map((h) => (
            <li key={h} className="flex gap-2 text-xs text-slate-500 sm:text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-600 sm:mt-2" />
              {h}
            </li>
          ))}
        </ul>
        <Link
          to="/for-business/signup"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:underline sm:mt-5 sm:text-sm"
        >
          <span className="hidden min-[400px]:inline">Learn more</span>
          <span className="min-[400px]:hidden">More</span>
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </Link>
      </div>
    </article>
  )
}
