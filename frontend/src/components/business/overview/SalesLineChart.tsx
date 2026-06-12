import type { DaySalesPoint } from '../../../lib/businessOverviewStats'

type SalesLineChartProps = {
  data: DaySalesPoint[]
  formatAmount: (n: number) => string
  tall?: boolean
}

const W = 480
const H_DEFAULT = 160
const H_TALL = 200
const PAD = { top: 20, right: 16, bottom: 32, left: 12 }

export function SalesLineChart({ data, formatAmount, tall = false }: SalesLineChartProps) {
  const H = tall ? H_TALL : H_DEFAULT
  const max = Math.max(...data.map((d) => d.amount), 1)
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom

  const points = data.map((d, i) => {
    const x = PAD.left + (i / Math.max(data.length - 1, 1)) * innerW
    const y = PAD.top + innerH - (d.amount / max) * innerH
    return { ...d, x, y }
  })

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1]?.x ?? PAD.left} ${PAD.top + innerH} L ${points[0]?.x ?? PAD.left} ${PAD.top + innerH} Z`

  return (
    <div className={`biz-overview-chart ${tall ? 'biz-overview-chart--tall' : ''}`} role="img" aria-label="Sales over the last 7 days">
      <svg viewBox={`0 0 ${W} ${H}`} className="biz-overview-chart__svg" preserveAspectRatio="none">
        <defs>
          <linearGradient id="biz-overview-chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(124, 58, 237, 0.35)" />
            <stop offset="100%" stopColor="rgba(124, 58, 237, 0)" />
          </linearGradient>
          <linearGradient id="biz-overview-chart-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1={PAD.left}
            x2={W - PAD.right}
            y1={PAD.top + innerH * ratio}
            y2={PAD.top + innerH * ratio}
            className="biz-overview-chart__grid-line"
          />
        ))}
        <path d={areaPath} fill="url(#biz-overview-chart-fill)" />
        <path d={linePath} fill="none" stroke="url(#biz-overview-chart-line)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <g key={p.date}>
            <circle cx={p.x} cy={p.y} r="4.5" className="biz-overview-chart__dot" />
            <title>{`${p.label}: ${formatAmount(p.amount)}`}</title>
          </g>
        ))}
      </svg>
      <div className="biz-overview-chart__labels">
        {data.map((d) => (
          <span key={d.date} className="biz-overview-chart__label">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  )
}
