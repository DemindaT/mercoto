import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { GarageComparisonColumn, ServiceTask } from '../../data/comparisonMatrix'
import type { ComparePriority } from '../../data/comparisonMatrix'
import { getWinnerColumnId } from '../../data/comparisonMatrix'
import { formatPrice } from '../../data/catalog'
import { bookPath } from '../../lib/auth'
import { InclusionCell } from './InclusionCell'

type Props = {
  tasks: ServiceTask[]
  columns: GarageComparisonColumn[]
  priority: ComparePriority
}

const WINNER_COLUMN_CLASS = 'compare-matrix-col--winner'

function garageColumnClasses(businessId: string, winnerId: string | null, base = '') {
  const isWinner = winnerId !== null && businessId === winnerId
  return [
    base,
    'border-l border-slate-200/80 transition-colors duration-150',
    isWinner ? WINNER_COLUMN_CLASS : '',
  ]
    .filter(Boolean)
    .join(' ')
}

export function SideBySideMatrix({ tasks, columns, priority: _priority }: Props) {
  void _priority /* drives column sort order via parent getComparisonMatrix */
  const winnerId = useMemo(() => getWinnerColumnId(columns), [columns])
  const [runnerUpIdx, setRunnerUpIdx] = useState(1)

  const mobileGarages = useMemo(() => {
    if (columns.length === 0) return []
    if (columns.length <= 3) return columns
    const winner = columns[0]!
    const second = columns[runnerUpIdx] ?? columns[1] ?? columns[0]
    return [winner, second]
  }, [columns, runnerUpIdx])

  if (columns.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-brand-gray-300 p-8 text-center text-sm text-brand-gray-500">
        No garages match this package for your vehicle.
      </p>
    )
  }

  return (
    <div className="side-by-side-matrix overflow-hidden rounded-xl border border-brand-gray-200 bg-white shadow-sm">
      {/* Desktop / tablet ≥768px */}
      <div className="matrix-scroll-pane hidden max-h-[min(70vh,720px)] overflow-auto md:block">
        <table className="matrix-table w-full min-w-[880px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="matrix-sticky-left-col matrix-sticky-corner sticky top-0 z-40 min-w-[220px] border-r border-slate-200 bg-white px-4 py-3 align-top">
                <MatrixCornerLabel />
              </th>
              {columns.map((col) => (
                <th
                  key={col.businessId}
                  className={`matrix-sticky-header sticky top-0 z-20 min-w-[180px] px-3 py-3 align-top ${
                    col.businessId === winnerId
                      ? garageColumnClasses(col.businessId, winnerId)
                      : garageColumnClasses(col.businessId, winnerId, 'bg-white')
                  }`}
                >
                  <GarageColumnHeader column={col} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tasks.map((task, rowIdx) => (
              <tr
                key={task.id}
                className={`matrix-row group transition-colors duration-150 hover:bg-slate-100 ${
                  rowIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white'
                }`}
              >
                <td
                  className={`matrix-sticky-left-col sticky left-0 z-20 border-r border-slate-200 px-4 py-3 font-medium text-brand-black group-hover:bg-slate-100 ${
                    rowIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white'
                  }`}
                >
                  {task.label}
                </td>
                {columns.map((col) => (
                  <td
                    key={col.businessId + task.id}
                    className={`matrix-garage-cell px-3 py-3 text-center group-hover:bg-slate-100 ${garageColumnClasses(col.businessId, winnerId)}`}
                  >
                    <InclusionCell
                      included={col.taskInclusion[task.id] ?? false}
                      specifics={
                        col.taskInclusion[task.id]
                          ? col.taskSpecifics[task.id]
                          : undefined
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot className="matrix-sticky-foot">
            <tr className="matrix-sticky-foot-summary border-t-2 border-slate-200 bg-slate-50 font-semibold">
              <td className="matrix-sticky-left-col matrix-sticky-foot-summary-cell sticky bottom-[4.25rem] left-0 z-30 border-r border-slate-200 bg-slate-50 px-4 py-4 text-brand-black">
                Tasks included
              </td>
              {columns.map((col) => (
                <td
                  key={col.businessId + '-count'}
                  className={`matrix-garage-cell matrix-sticky-foot-summary-cell sticky bottom-[4.25rem] z-20 px-3 py-4 text-center text-brand-primary ${garageColumnClasses(col.businessId, winnerId, 'bg-slate-50')}`}
                >
                  {col.includedCount} / {tasks.length}
                </td>
              ))}
            </tr>
            <tr className="border-t border-slate-200">
              <td className="matrix-sticky-left-col matrix-sticky-corner-bottom sticky bottom-0 left-0 z-40 border-r border-slate-200 bg-white px-4 py-4" />
              {columns.map((col) => (
                <td
                  key={col.businessId + '-cta'}
                  className={`matrix-garage-cell matrix-sticky-footer sticky bottom-0 z-30 bg-white px-3 py-4 ${garageColumnClasses(col.businessId, winnerId)}`}
                >
                  <Link
                    to={bookPath(col.businessId)}
                    className={`block w-full rounded-full py-3 text-center text-sm font-bold transition-colors ${
                      col.businessId === winnerId
                        ? 'bg-brand-primary text-white shadow-md hover:bg-brand-accent'
                        : 'bg-brand-primary/90 text-white hover:bg-brand-accent'
                    }`}
                  >
                    Book now
                  </Link>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Mobile <768px — winner + runner-up only */}
      <div className="md:hidden">
        {columns.length > 3 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
            <label className="text-xs font-bold uppercase text-brand-gray-500">
              Compare more
            </label>
            <select
              className="min-w-0 flex-1 rounded-full border-2 border-brand-gray-200 bg-white px-3 py-2 text-sm font-medium"
              value={runnerUpIdx}
              onChange={(e) => setRunnerUpIdx(Number(e.target.value))}
            >
              {columns.map((col, idx) => {
                if (idx === 0) return null
                return (
                  <option key={col.businessId} value={idx}>
                    vs {col.business.name}
                  </option>
                )
              })}
            </select>
          </div>
        )}

        <div className="matrix-scroll-pane max-h-[min(75vh,640px)] overflow-auto">
          <table className="matrix-table matrix-table--mobile w-full border-collapse text-sm">
            <colgroup>
              <col className="matrix-col-label" />
              {mobileGarages.map((col) => (
                <col key={col.businessId} className="matrix-col-garage" />
              ))}
            </colgroup>
            <thead>
              <tr className="border-b border-slate-200">
                <th className="matrix-sticky-left-col matrix-sticky-corner sticky top-0 z-40 border-r border-slate-200 bg-white px-3 py-2 align-top">
                  <MatrixCornerLabel compact />
                </th>
                {mobileGarages.map((col) => (
                  <th
                    key={col.businessId}
                    className={`matrix-garage-cell sticky top-0 z-20 px-2 py-2 align-top ${
                      col.businessId === winnerId
                        ? garageColumnClasses(col.businessId, winnerId)
                        : garageColumnClasses(col.businessId, winnerId, 'bg-white')
                    }`}
                  >
                    <GarageColumnHeader column={col} compact />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((task, rowIdx) => (
                <tr
                  key={task.id}
                  className={`matrix-row transition-colors hover:bg-slate-100 ${
                    rowIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white'
                  }`}
                >
                  <td
                    className={`matrix-sticky-left-col sticky left-0 z-20 border-r border-slate-200 px-3 py-2.5 text-xs font-medium ${
                      rowIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white'
                    }`}
                  >
                    {task.label}
                  </td>
                  {mobileGarages.map((col) => (
                    <td
                      key={col.businessId + task.id}
                      className={`matrix-garage-cell px-2 py-2.5 text-center ${garageColumnClasses(col.businessId, winnerId)}`}
                    >
                      <InclusionCell
                        included={col.taskInclusion[task.id] ?? false}
                        specifics={
                          col.taskInclusion[task.id]
                            ? col.taskSpecifics[task.id]
                            : undefined
                        }
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot className="matrix-sticky-foot">
              <tr className="matrix-sticky-foot-summary border-t-2 border-slate-200 bg-slate-50 font-semibold">
                <td className="matrix-sticky-left-col matrix-sticky-foot-summary-cell sticky bottom-[3.25rem] left-0 z-30 border-r border-slate-200 bg-slate-50 px-3 py-3 text-xs text-brand-black">
                  Tasks included
                </td>
                {mobileGarages.map((col) => (
                  <td
                    key={col.businessId + '-m-count'}
                    className={`matrix-garage-cell matrix-sticky-foot-summary-cell sticky bottom-[3.25rem] z-20 px-2 py-3 text-center text-xs font-semibold text-brand-primary ${garageColumnClasses(col.businessId, winnerId, 'bg-slate-50')}`}
                  >
                    {col.includedCount} / {tasks.length}
                  </td>
                ))}
              </tr>
              <tr className="border-t border-slate-200">
                <td className="matrix-sticky-left-col matrix-sticky-corner-bottom sticky bottom-0 left-0 z-40 border-r border-slate-200 bg-white px-3 py-3" />
                {mobileGarages.map((col) => (
                  <td
                    key={col.businessId + '-m-cta'}
                    className={`matrix-garage-cell sticky bottom-0 z-20 bg-white px-2 py-3 ${garageColumnClasses(col.businessId, winnerId)}`}
                  >
                    <Link
                      to={bookPath(col.businessId)}
                      className="block w-full rounded-full bg-brand-primary py-2.5 text-center text-xs font-bold text-white"
                    >
                      Book now
                    </Link>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}

function MatrixCornerLabel({ compact }: { compact?: boolean }) {
  return (
    <span
      className={`font-bold uppercase tracking-wide text-brand-gray-500 ${compact ? 'text-[10px]' : 'text-xs'}`}
    >
      {compact ? 'Task' : 'Service task'}
    </span>
  )
}

function GarageColumnHeader({
  column,
  compact,
}: {
  column: GarageComparisonColumn
  compact?: boolean
}) {
  const { business, price, includedCount } = column
  const imgSize = compact ? 'h-8 w-8' : 'h-10 w-10'

  return (
    <div className="mx-auto flex w-full max-w-[11rem] flex-col items-center text-center">
      <div
        className={`flex w-full items-center justify-center gap-2 ${compact ? 'min-h-8' : 'min-h-10'}`}
      >
        <img
          alt=""
          className={`shrink-0 rounded-lg object-cover ${imgSize}`}
          src={business.imageUrl}
        />
        <p
          className={`min-w-0 flex-1 text-center font-bold leading-snug text-brand-black ${compact ? 'text-xs' : 'text-sm'}`}
        >
          {business.name}
        </p>
      </div>
      <p
        className={`mt-1.5 font-bold leading-none text-brand-primary ${compact ? 'text-base' : 'text-lg'}`}
      >
        {formatPrice(price)}
      </p>
      {!compact && (
        <p className="mt-1 text-xs font-semibold text-brand-gray-500">
          {includedCount} tasks included
        </p>
      )}
    </div>
  )
}
