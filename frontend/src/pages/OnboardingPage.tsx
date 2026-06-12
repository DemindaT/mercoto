import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { VehicleForm, emptyVehicle, isVehicleValid } from '../components/vehicles/VehicleForm'
import { useApp } from '../context/AppContext'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { useLicensePlateVerify } from '../hooks/useLicensePlateVerify'
import { requiresVehicleOnboarding } from '../lib/onboarding'

export function OnboardingPage() {
  const { ready } = useRequireAuth('/onboarding')
  const { addVehicle, checkPlate, requestOwnershipTransfer, completeOnboarding } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect') ?? '/dashboard'

  const [draft, setDraft] = useState(emptyVehicle())
  const [error, setError] = useState('')

  const {
    plateStatus,
    transferRequested,
    setTransferRequested,
    plateReady,
  } = useLicensePlateVerify(draft.registration, checkPlate)

  if (!ready) {
    return (
      <PageLayout hideFooter>
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-brand-gray-500">
          Loading…
        </div>
      </PageLayout>
    )
  }

  const skip = () => {
    completeOnboarding()
    navigate(redirect)
  }

  const finish = () => {
    if (!isVehicleValid(draft)) {
      setError('Complete VIN, plate, make, model, year, and fuel/transmission.')
      return
    }
    if (draft.registration.trim().length >= 4 && !plateReady) {
      if (plateStatus === 'exists' && !transferRequested) {
        setError('Request access for this plate or use a different plate.')
      } else if (plateStatus === 'checking') {
        setError('Please wait for license plate verification.')
      } else if (plateStatus === 'idle') {
        setError('Enter a valid license plate — we verify it automatically.')
      }
      return
    }
    addVehicle(draft)
    completeOnboarding()
    navigate(redirect)
  }

  const vehicleRequired = requiresVehicleOnboarding(redirect)

  return (
    <PageLayout>
      <div className="mx-auto max-w-xl px-4 pb-16 pt-4 sm:px-6">
        <BackLink to={redirect.startsWith('/') ? redirect : '/'} label="Back" />
        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-brand-primary">
          Digital Glovebox
        </p>
        <h1 className="mt-2 text-2xl font-bold text-brand-black">
          {vehicleRequired ? 'Add your first vehicle' : 'Add a vehicle (optional)'}
        </h1>
        <p className="mt-2 text-sm text-brand-gray-600">
          {vehicleRequired
            ? 'Required for bookings, price comparison, and compatible parts. Your license plate is verified as you type.'
            : 'Optional for selling parts or browsing shops. Add a vehicle if you plan to book garage services later.'}
        </p>

        <div className="mt-8 rounded-xl border border-brand-gray-200 bg-white p-5">
          <VehicleForm
            value={draft}
            onChange={setDraft}
            plateStatus={plateStatus}
            transferRequested={transferRequested}
            onRequestTransfer={() => {
              requestOwnershipTransfer(draft.registration)
              setTransferRequested(true)
            }}
          />
          {error && <p className="mt-3 text-sm text-error">{error}</p>}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="button" className="btn-primary flex-1 py-3" onClick={finish}>
            Save to glovebox & continue
          </button>
          {!vehicleRequired && (
            <button type="button" className="btn-secondary flex-1 py-3" onClick={skip}>
              Skip for now
            </button>
          )}
        </div>
      </div>
    </PageLayout>
  )
}
