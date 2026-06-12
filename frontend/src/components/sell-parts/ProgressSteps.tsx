const STEPS = ['Details', 'Media', 'Preview'] as const

type Props = {
  current: 0 | 1 | 2
}

export function ProgressSteps({ current }: Props) {
  return (
    <nav className="sp-progress" aria-label="Progress">
      {STEPS.map((label, i) => (
        <span key={label} className="contents">
          {i > 0 && <span className="sp-progress__line" aria-hidden />}
          <span
            className={`sp-progress__step ${
              i === current ? 'sp-progress__step--active' : i < current ? 'sp-progress__step--done' : ''
            }`}
          >
            <span className="sp-progress__dot">{i + 1}</span>
            {label}
          </span>
        </span>
      ))}
    </nav>
  )
}
