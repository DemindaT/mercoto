import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AccountLayout } from '../components/layout/AccountLayout'
import { BackLink } from '../components/ui/BackLink'
import { useApp } from '../context/AppContext'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { getBusinessDetail } from '../data/catalog'
import { vehicleLabel } from '../data/vehicles'
import { api } from '../api/client'
import {
  deleteCloudMedia,
  filterCloudMediaUrls,
  isCloudMediaUrl,
  uploadPendingQuotePhoto,
} from '../lib/cloudMedia'
import {
  QUOTE_JOB_TYPES,
  type QuoteJobTypeId,
} from '../data/flows'

const MAX_PHOTOS = 5
const STEPS = ['Job type', 'Garage & vehicle', 'Details'] as const
const STEP_SHORT = ['Job', 'Garage', 'Details'] as const

export function QuoteNewPage() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const lockedBusinessId = searchParams.get('business')
  const authPath = `${location.pathname}${location.search}`

  const { ready } = useRequireAuth(authPath)
  const { vehicles, user } = useApp()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState(0)
  const [jobType, setJobType] = useState<QuoteJobTypeId | ''>('')
  const [businessId, setBusinessId] = useState<string>(lockedBusinessId ?? '')
  const [marketplaceBusinesses, setMarketplaceBusinesses] = useState<
    { id: string; name: string; imageUrl: string }[]
  >([])
  const [description, setDescription] = useState('')
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id ?? '')
  const [photoUrls, setPhotoUrls] = useState<string[]>([])
  const [uploadingPhotos, setUploadingPhotos] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (lockedBusinessId) setBusinessId(lockedBusinessId)
  }, [lockedBusinessId])

  useEffect(() => {
    void (async () => {
      try {
        const list = await api.businesses.recommended()
        setMarketplaceBusinesses(list)
        if (!lockedBusinessId && list[0]?.id) {
          setBusinessId((current) => current || list[0]!.id)
        }
      } catch {
        /* fallback to catalog detail below */
      }
    })()
  }, [lockedBusinessId])

  useEffect(() => {
    if (vehicles.length > 0 && !vehicles.some((v) => v.id === vehicleId)) {
      setVehicleId(vehicles[0]!.id)
    }
  }, [vehicles, vehicleId])

  if (!ready) return null

  const marketplaceBusiness = marketplaceBusinesses.find((b) => b.id === businessId)
  const catalogBusiness = getBusinessDetail(businessId)
  const business = marketplaceBusiness
    ? {
        id: marketplaceBusiness.id,
        name: marketplaceBusiness.name,
        imageUrl: marketplaceBusiness.imageUrl,
      }
    : catalogBusiness
  const garageLocked = !!lockedBusinessId && !!business
  const vehicle = vehicles.find((v) => v.id === vehicleId)
  const selectedJob = QUOTE_JOB_TYPES.find((t) => t.id === jobType)

  const onFiles = (files: FileList | null) => {
    if (!files || !user?.id) return
    const remaining = MAX_PHOTOS - photoUrls.length
    const slice = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, remaining)

    void (async () => {
      setUploadingPhotos(true)
      try {
        const uploaded: string[] = []
        for (const file of slice) {
          uploaded.push(await uploadPendingQuotePhoto(file, user.id))
        }
        setPhotoUrls((prev) => filterCloudMediaUrls([...prev, ...uploaded]))
      } catch (err) {
        console.error('[QuoteNewPage] photo upload failed', err)
        setSubmitError('Photo upload failed. Check you are signed in and try again.')
      } finally {
        setUploadingPhotos(false)
      }
    })()
  }

  const removePhoto = (index: number) => {
    const url = photoUrls[index]
    void (async () => {
      if (url && isCloudMediaUrl(url)) {
        try {
          await deleteCloudMedia(url)
        } catch (err) {
          console.error('[QuoteNewPage] photo delete failed', err)
        }
      }
      setPhotoUrls((prev) => prev.filter((_, i) => i !== index))
    })()
  }

  const submit = () => {
    if (!business || !description.trim() || !vehicle || !jobType || submitting) return
    const jobLabel = QUOTE_JOB_TYPES.find((t) => t.id === jobType)?.label ?? jobType

    void (async () => {
      setSubmitting(true)
      setSubmitError(null)
      try {
        const created = await api.business.quotes.submit({
          businessId: business.id,
          vehicleLabel: vehicleLabel(vehicle),
          description: `[${jobLabel}] ${description.trim()}`,
          photoUrls: filterCloudMediaUrls(photoUrls),
        })
        navigate(`/appointments?tab=quotations&quote=${created.id}`)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not submit quote'
        setSubmitError(message)
        console.error('[QuoteNewPage] submit failed', err)
      } finally {
        setSubmitting(false)
      }
    })()
  }

  const canNextStep = () => {
    if (step === 0) return !!jobType
    if (step === 1) return !!vehicle && !!business
    return false
  }

  return (
    <AccountLayout>
      <div className="quote-new-page pb-16">
        <BackLink
          to={garageLocked ? `/business/${businessId}` : '/appointments?tab=quotations'}
          label={garageLocked ? (business?.name ?? 'Garage') : 'Requested quotations'}
        />
        <h1 className="quote-new-page__title mt-3 font-bold text-brand-black">Request a quotation</h1>
        {!garageLocked && (
          <p className="quote-new-page__intro mt-2 text-brand-gray-600">
            Tell us the job type, pick your garage and vehicle, then describe the work.
          </p>
        )}

        <div className={`quote-new-page__steps flex gap-2 ${garageLocked ? 'mt-4' : 'mt-6'}`}>
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={`quote-new-page__step-pill min-w-0 flex-1 rounded-full px-2 py-2 text-center font-semibold ${
                step === i
                  ? 'bg-brand-primary text-white'
                  : step > i
                    ? 'bg-brand-primary/15 text-brand-primary'
                    : 'bg-brand-gray-100 text-brand-gray-500'
              }`}
            >
              <span className="sm:hidden">
                {i + 1}. {STEP_SHORT[i]}
              </span>
              <span className="hidden sm:inline">
                {i + 1}. {label}
              </span>
            </div>
          ))}
        </div>

        <div className="quote-new-page__card mt-6 space-y-5 rounded-xl border border-brand-gray-200 bg-white">
          {step === 0 && (
            <>
              <div>
                <label className="quote-new-page__label mb-2 block text-brand-black">
                  What type of job do you need?
                </label>
                <p className="quote-new-page__hint mb-4 text-brand-gray-500">
                  Garages use this to route your request to the right team.
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {QUOTE_JOB_TYPES.map((type) => {
                    const active = jobType === type.id
                    return (
                      <button
                        key={type.id}
                        type="button"
                        className={`quote-new-page__job-btn rounded-xl border-2 px-4 py-3.5 text-left transition ${
                          active
                            ? 'border-brand-primary bg-brand-primary/5'
                            : 'border-brand-gray-200 hover:border-brand-primary/40'
                        }`}
                        onClick={() => setJobType(type.id)}
                      >
                        <p className="quote-new-page__job-label font-semibold text-brand-black">
                          {type.label}
                        </p>
                        <p className="quote-new-page__job-hint mt-1 text-brand-gray-500">{type.hint}</p>
                      </button>
                    )
                  })}
                </div>
              </div>
              <button
                type="button"
                className="quote-new-page__btn btn-primary w-full"
                disabled={!canNextStep()}
                onClick={() => setStep(1)}
              >
                Continue
              </button>
            </>
          )}

          {step === 1 && (
            <>
              {selectedJob && (
                <p className="quote-new-page__chip rounded-lg bg-brand-gray-50 px-4 py-3 text-brand-gray-700">
                  <span className="font-semibold text-brand-black">Job:</span> {selectedJob.label}
                </p>
              )}
              <div>
                <label className="quote-new-page__field-label mb-2 block text-brand-gray-600">
                  Garage
                </label>
                {garageLocked && business ? (
                  <div className="quote-new-page__garage-card flex items-center gap-3.5 rounded-xl border border-brand-gray-200 bg-brand-gray-50 px-4 py-4">
                    <img
                      alt=""
                      className="quote-new-page__garage-thumb h-14 w-14 shrink-0 rounded-lg object-cover sm:h-12 sm:w-12"
                      src={business.imageUrl}
                    />
                    <div className="min-w-0">
                      <p className="quote-new-page__garage-name font-bold text-brand-black">
                        {business.name}
                      </p>
                      <p className="quote-new-page__garage-meta mt-0.5 text-brand-gray-500">
                        {catalogBusiness?.venueType ?? 'Garage'}
                        {catalogBusiness?.location
                          ? ` · ${catalogBusiness.location.split(',')[0]?.trim()}`
                          : ''}
                      </p>
                    </div>
                  </div>
                ) : (
                  <select
                    className="input-field quote-new-page__select"
                    value={businessId}
                    onChange={(e) => setBusinessId(e.target.value)}
                  >
                    {marketplaceBusinesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              {vehicles.length > 0 ? (
                <div>
                  <label className="quote-new-page__field-label mb-2 block text-brand-gray-600">
                    Vehicle
                  </label>
                  <select
                    className="input-field quote-new-page__select"
                    value={vehicleId}
                    onChange={(e) => setVehicleId(e.target.value)}
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {vehicleLabel(v)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <p className="quote-new-page__error text-error">
                  <Link to="/onboarding" className="underline">
                    Add a vehicle
                  </Link>{' '}
                  first.
                </p>
              )}
              <div className="quote-new-page__nav flex gap-2.5">
                <button
                  type="button"
                  className="quote-new-page__btn btn-secondary flex-1"
                  onClick={() => setStep(0)}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="quote-new-page__btn btn-primary flex-1"
                  disabled={!canNextStep()}
                  onClick={() => setStep(2)}
                >
                  Continue
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              {selectedJob && business && vehicle && (
                <div className="quote-new-page__summary space-y-2 rounded-lg bg-brand-gray-50 px-4 py-3.5 text-brand-gray-700">
                  <p>
                    <span className="font-semibold text-brand-black">Job:</span> {selectedJob.label}
                  </p>
                  <p>
                    <span className="font-semibold text-brand-black">Garage:</span> {business.name}
                  </p>
                  <p>
                    <span className="font-semibold text-brand-black">Vehicle:</span>{' '}
                    {vehicleLabel(vehicle)}
                  </p>
                </div>
              )}
              <div>
                <label className="quote-new-page__field-label mb-2 block text-brand-gray-600">
                  Describe the issue or work needed
                </label>
                <textarea
                  className="input-field quote-new-page__textarea min-h-[140px]"
                  placeholder={
                    jobType === 'bodywork'
                      ? 'e.g. Deep scratch on left rear door, colour match needed…'
                      : 'Add details so the garage can prepare an accurate quote…'
                  }
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div>
                <label className="quote-new-page__field-label mb-2 block text-brand-gray-600">
                  Upload photos ({photoUrls.length}/{MAX_PHOTOS})
                </label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => onFiles(e.target.files)}
                />
                <button
                  type="button"
                  className="quote-new-page__btn btn-secondary w-full"
                  disabled={photoUrls.length >= MAX_PHOTOS || uploadingPhotos}
                  onClick={() => fileRef.current?.click()}
                >
                  {uploadingPhotos ? 'Uploading to cloud…' : 'Upload photos'}
                </button>
                {submitError && (
                  <p className="mt-2 text-sm text-red-600">{submitError}</p>
                )}
                {photoUrls.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {photoUrls.map((url, i) => (
                      <div key={url} className="relative">
                        <img alt="" className="aspect-square rounded-lg object-cover" src={url} />
                        <button
                          type="button"
                          className="absolute right-1 top-1 rounded-full bg-brand-black/60 px-2 py-0.5 text-sm text-white"
                          onClick={() => removePhoto(i)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="quote-new-page__nav flex gap-2.5">
                <button
                  type="button"
                  className="quote-new-page__btn btn-secondary flex-1"
                  onClick={() => setStep(1)}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="quote-new-page__btn btn-primary flex-1"
                  disabled={!description.trim() || !vehicle || !jobType || submitting}
                  onClick={submit}
                >
                  {submitting ? 'Submitting…' : 'Request quote'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </AccountLayout>
  )
}
