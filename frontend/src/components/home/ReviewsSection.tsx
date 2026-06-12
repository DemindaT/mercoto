import { PLATFORM_REVIEWS } from '../../data/homeContent'
import { StarIcon } from '../icons'
import { HomeCarousel } from './HomeCarousel'

export function ReviewsSection() {
  return (
    <HomeCarousel title="Reviews">
      {PLATFORM_REVIEWS.map((r) => (
        <article key={r.id} className="home-card">
          <div className="review-card-inner flex h-full min-h-[10rem] flex-col rounded-xl bg-[#f4f4f5] p-3.5 sm:min-h-[240px] sm:rounded-2xl sm:p-6">
            <div className="mb-2 flex gap-0.5 sm:mb-4">
              {Array.from({ length: r.rating }).map((_, i) => (
                <StarIcon key={i} className="h-3 w-3 text-amber-400 sm:h-4 sm:w-4" />
              ))}
            </div>
            <h3 className="text-xs font-bold leading-snug text-brand-black sm:text-base">
              {r.title}
            </h3>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-brand-gray-700 sm:mt-2 sm:text-sm">
              {r.text}
            </p>
            <div className="mt-3 flex items-center gap-2 sm:mt-5 sm:gap-3">
              <img
                alt=""
                className="h-8 w-8 shrink-0 rounded-full object-cover sm:h-10 sm:w-10"
                src={r.avatarUrl}
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-brand-black sm:text-sm">{r.author}</p>
                <p className="text-xs text-brand-gray-500 sm:text-sm">
                  {r.city}
                  {r.country ? `, ${r.country}` : ''}
                </p>
              </div>
            </div>
          </div>
        </article>
      ))}
    </HomeCarousel>
  )
}
