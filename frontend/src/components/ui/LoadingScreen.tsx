import './loading-screen.css'

export type LoadingVariant = 'consumer' | 'business'

type LoadingScreenProps = {
  variant?: LoadingVariant
  /** Full viewport height (default true). */
  fullScreen?: boolean
  /** Compact block for in-page sections. */
  inline?: boolean
  /** Smaller footprint for lists and panels. */
  compact?: boolean
  /** Fill a flex parent (e.g. between header and footer). */
  fill?: boolean
  className?: string
}

export function LoadingScreen({
  variant = 'consumer',
  fullScreen = true,
  inline = false,
  compact = false,
  fill = false,
  className = '',
}: LoadingScreenProps) {
  const rootClass = [
    'mercoto-loader',
    `mercoto-loader--${variant}`,
    fullScreen && !inline ? 'mercoto-loader--fullscreen' : '',
    inline ? 'mercoto-loader--inline' : '',
    compact ? 'mercoto-loader--compact' : '',
    fill ? 'mercoto-loader--fill' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={rootClass} role="status" aria-live="polite" aria-busy="true" aria-label="Loading">
      <div className="mercoto-loader__content">
        <div className="mercoto-loader__mark" aria-hidden>
          <span className="mercoto-loader__ring" />
          <span className="mercoto-loader__core">
            <span className="mercoto-loader__glyph">M</span>
          </span>
        </div>
        <p className="mercoto-loader__label">
          Loading
          <span className="mercoto-loader__dots" aria-hidden>
            <span className="mercoto-loader__dot" />
            <span className="mercoto-loader__dot" />
            <span className="mercoto-loader__dot" />
          </span>
        </p>
      </div>
    </div>
  )
}
