import { useMemo, useState } from 'react'
import { ComparisonFilters } from '../components/compare/ComparisonFilters'
import { CompareSetup } from '../components/compare/CompareSetup'
import { SideBySideMatrix } from '../components/compare/SideBySideMatrix'
import { AccountLayout } from '../components/layout/AccountLayout'
import { useRequireAuth } from '../hooks/useRequireAuth'
import type { ComparePriority } from '../data/comparisonMatrix'
import { COMPARE_GARAGE_COUNT, getComparisonMatrix } from '../data/comparisonMatrix'
import { SERVICE_PACKAGES } from '../data/flows'
import { RECOMMENDED_BUSINESSES } from '../data/home'

type SetupStep = 'garages' | 'service'

export function ComparePage() {
  const { ready } = useRequireAuth('/compare')
  const [phase, setPhase] = useState<'setup' | 'results'>('setup')
  const [setupStep, setSetupStep] = useState<SetupStep>('garages')
  const [selectedGarageIds, setSelectedGarageIds] = useState<string[]>([])
  const [packageId, setPackageId] = useState('')
  const [priority, setPriority] = useState<ComparePriority>('budget')

  const selectedPackage = SERVICE_PACKAGES.find((p) => p.id === packageId)
  const selectedGarages = selectedGarageIds
    .map((id) => RECOMMENDED_BUSINESSES.find((b) => b.id === id))
    .filter(Boolean)

  const { tasks, columns } = useMemo(
    () =>
      phase === 'results' && packageId && selectedGarageIds.length === COMPARE_GARAGE_COUNT
        ? getComparisonMatrix(packageId, priority, selectedGarageIds)
        : { tasks: [], columns: [] },
    [phase, packageId, priority, selectedGarageIds],
  )

  const startOver = () => {
    setPhase('setup')
    setSetupStep('garages')
    setSelectedGarageIds([])
    setPackageId('')
  }

  const editGarages = () => {
    setPhase('setup')
    setSetupStep('garages')
  }

  const editService = () => {
    setPhase('setup')
    setSetupStep('service')
  }

  if (!ready) {
    return (
      <AccountLayout>
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-brand-gray-500">
          Loading…
        </div>
      </AccountLayout>
    )
  }

  return (
    <AccountLayout wide>
      <div className="compare-page pb-20">
        <div>
          <h1 className="text-2xl font-bold text-brand-black sm:text-3xl">Comparison</h1>
        </div>

        {phase === 'setup' ? (
          <div className="mt-6">
            <CompareSetup
              step={setupStep}
              selectedGarageIds={selectedGarageIds}
              packageId={packageId}
              onGarageIdsChange={setSelectedGarageIds}
              onPackageIdChange={setPackageId}
              onStepChange={setSetupStep}
              onCompare={() => setPhase('results')}
            />
          </div>
        ) : (
          <>
            <div className="mt-6 rounded-xl border border-brand-gray-200 bg-white p-4 shadow-sm sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-brand-gray-500">
                Your comparison
              </p>
              <p className="mt-2 text-sm font-bold text-brand-black">
                {selectedPackage?.name ?? 'Service'}
              </p>
              <p className="mt-1 text-sm text-brand-gray-600">
                {selectedGarages.map((g) => g!.name).join(' · ')}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full border border-brand-gray-200 bg-white px-4 py-2 text-xs font-semibold text-brand-gray-700 transition-colors hover:border-brand-gray-300 hover:bg-brand-gray-50 sm:text-sm"
                  onClick={editGarages}
                >
                  Change garages
                </button>
                <button
                  type="button"
                  className="rounded-full border border-brand-gray-200 bg-white px-4 py-2 text-xs font-semibold text-brand-gray-700 transition-colors hover:border-brand-gray-300 hover:bg-brand-gray-50 sm:text-sm"
                  onClick={editService}
                >
                  Change service
                </button>
                <button
                  type="button"
                  className="rounded-full border border-brand-gray-300 bg-brand-gray-100 px-4 py-2 text-xs font-semibold text-brand-black transition-colors hover:bg-brand-gray-200 sm:text-sm"
                  onClick={startOver}
                >
                  Start over
                </button>
              </div>
            </div>

            <div className="mt-6">
              <ComparisonFilters priority={priority} onPriorityChange={setPriority} />
            </div>

            <div className="mt-6">
              <SideBySideMatrix tasks={tasks} columns={columns} priority={priority} />
            </div>

            <p className="mt-4 text-center text-xs text-brand-gray-500">
              Comparing {COMPARE_GARAGE_COUNT} garages for {selectedPackage?.name} · winner
              highlighted for current sort
            </p>
          </>
        )}
      </div>
    </AccountLayout>
  )
}
