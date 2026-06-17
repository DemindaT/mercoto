import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BusinessSetupCategoryGrid } from '../../components/business-setup/BusinessSetupCategoryGrid'
import { BusinessSetupServiceLocationOptions } from '../../components/business-setup/BusinessSetupServiceLocationOptions'
import { BusinessSetupShell } from '../../components/business-setup/BusinessSetupShell'
import { BusinessSetupSuccess } from '../../components/business-setup/BusinessSetupSuccess'
import { BusinessSetupReferralSource } from '../../components/business-setup/BusinessSetupReferralSource'
import { BusinessSetupServiceCenterPhoto } from '../../components/business-setup/BusinessSetupServiceCenterPhoto'
import { BusinessSetupVenueLocation } from '../../components/business-setup/BusinessSetupVenueLocation'
import { OpeningHoursSelector } from '../../components/business/OpeningHoursSelector'
import { LoadingScreen } from '../../components/ui/LoadingScreen'
import { useBusinessSetup } from '../../context/BusinessSetupContext'
import {
  BUSINESS_SETUP_STEP_COUNT,
  BUSINESS_SETUP_SUCCESS_STEP,
  formatCategorySelection,
  getReferralSourceLabel,
  getServiceLocationLabel,
  validateBusinessSetupStep,
  type SetupStepErrors,
} from '../../data/businessSetup'
import { formatOpeningHoursNote, formatOpeningHoursSummary } from '../../data/openingHours'
import {
  BUSINESS_DASHBOARD_PATH,
  FOR_BUSINESS_CHOOSE_PATH,
  getBusinessAccountChoice,
} from '../../lib/businessAccount'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import '../../business-setup/business-setup.css'

export function ForBusinessSetupPage() {
  const navigate = useNavigate()
  const { ready } = useRequireAuth('/for-business/setup')
  const { draft, setupComplete, updateDraft, completeSetup } = useBusinessSetup()
  const [step, setStep] = useState(1)
  const [errors, setErrors] = useState<SetupStepErrors>({})
  const [finishing, setFinishing] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    if (!ready) return
    if (setupComplete) {
      setStep(BUSINESS_SETUP_SUCCESS_STEP)
      return
    }
    const hasDraftProgress =
      Boolean(draft.businessName.trim()) ||
      Boolean(draft.primaryCategoryId) ||
      Boolean(draft.serviceLocationType)
    if (getBusinessAccountChoice() !== 'create' && !hasDraftProgress) {
      navigate(FOR_BUSINESS_CHOOSE_PATH, { replace: true })
    }
  }, [ready, setupComplete, draft.businessName, draft.primaryCategoryId, draft.serviceLocationType, navigate])

  const goBack = () => {
    if (step > 1) {
      setStep((s) => s - 1)
      setErrors({})
    }
  }

  const goNext = async () => {
    const fieldErrors = validateBusinessSetupStep(step, draft)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) return

    if (step < BUSINESS_SETUP_STEP_COUNT) {
      setStep((s) => s + 1)
      setErrors({})
      return
    }

    setFinishing(true)
    setSaveError('')
    try {
      await completeSetup()
      setStep(BUSINESS_SETUP_SUCCESS_STEP)
    } catch (err) {
      console.error('[ForBusinessSetupPage] Failed to save business setup:', err)
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Could not save business profile right now. Please try again.',
      )
    } finally {
      setFinishing(false)
    }
  }

  if (!ready) {
    return (
      <div className="bs-setup">
        <LoadingScreen variant="business" />
      </div>
    )
  }

  if (step === BUSINESS_SETUP_SUCCESS_STEP) {
    return (
      <BusinessSetupSuccess onDone={() => navigate(BUSINESS_DASHBOARD_PATH, { replace: true })} />
    )
  }

  return (
    <BusinessSetupShell
      step={step}
      onContinue={goNext}
      onBack={goBack}
      onClose={() =>
        navigate(step === 1 ? FOR_BUSINESS_CHOOSE_PATH : '/for-business')
      }
      wide={step === 2}
      continueDisabled={finishing}
      continueLabel={step === BUSINESS_SETUP_STEP_COUNT ? 'Finish' : 'Continue'}
    >
      {saveError && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {saveError}
        </p>
      )}
      {step === 1 && (
        <>
          <p className="bs-setup__eyebrow">Account setup</p>
          <h1 className="bs-setup__title">What&apos;s your business name?</h1>
          <p className="bs-setup__lead">
            This is the brand name your clients will see. Your billing and legal name can be added
            later.
          </p>
          <div className="bs-setup__form">
            <div className={`bs-setup__field ${errors.businessName ? 'bs-setup__field--error' : ''}`}>
              <label htmlFor="bs-business-name">Business name</label>
              <input
                id="bs-business-name"
                type="text"
                autoFocus
                value={draft.businessName}
                onChange={(e) => {
                  updateDraft({ businessName: e.target.value })
                  if (errors.businessName) setErrors((x) => ({ ...x, businessName: undefined }))
                }}
              />
              {errors.businessName && <p className="bs-setup__error">{errors.businessName}</p>}
            </div>
            <div className="bs-setup__field">
              <label htmlFor="bs-website">Website (Optional)</label>
              <input
                id="bs-website"
                type="url"
                placeholder="www.yoursite.com"
                value={draft.website}
                onChange={(e) => updateDraft({ website: e.target.value })}
              />
            </div>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <p className="bs-setup__eyebrow">Account setup</p>
          <h1 className="bs-setup__title">Select categories that best describe your business</h1>
          <p className="bs-setup__lead">
            Choose your primary and up to 3 related service types.
          </p>
          <BusinessSetupCategoryGrid
            primaryId={draft.primaryCategoryId}
            relatedIds={draft.relatedCategoryIds}
            error={errors.categories}
            onChange={(primaryCategoryId, relatedCategoryIds) => {
              updateDraft({ primaryCategoryId, relatedCategoryIds })
              if (errors.categories) setErrors((x) => ({ ...x, categories: undefined }))
            }}
          />
        </>
      )}

      {step === 3 && (
        <>
          <p className="bs-setup__eyebrow">Account setup</p>
          <h1 className="bs-setup__title">Where do you provide your services?</h1>
          <BusinessSetupServiceLocationOptions
            value={draft.serviceLocationType}
            error={errors.serviceLocationType}
            onChange={(serviceLocationType) => {
              updateDraft({ serviceLocationType })
              if (errors.serviceLocationType) {
                setErrors((x) => ({ ...x, serviceLocationType: undefined }))
              }
            }}
          />
        </>
      )}

      {step === 4 && draft.serviceLocationType === 'virtual' && (
        <>
          <p className="bs-setup__eyebrow">Account setup</p>
          <h1 className="bs-setup__title">You&apos;re set for virtual services</h1>
          <p className="bs-setup__lead">
            Online services do not need a public address. You can add service areas later in
            settings.
          </p>
          <p className="bs-setup__category-hint mt-10">Tap Continue to add your service center photo.</p>
        </>
      )}

      {step === 4 &&
        (draft.serviceLocationType === 'physical' || draft.serviceLocationType === 'mobile') && (
          <BusinessSetupVenueLocation
            draft={draft}
            errors={errors}
            variant={draft.serviceLocationType}
            onUpdate={updateDraft}
            onClearError={(key) => setErrors((x) => ({ ...x, [key]: undefined }))}
          />
        )}

      {step === 5 && (
        <BusinessSetupServiceCenterPhoto
          photoUrls={draft.serviceCenterPhotoUrls}
          logoUrl={draft.logoUrl}
          error={errors.serviceCenterPhotoUrls}
          onChange={(serviceCenterPhotoUrls) => {
            updateDraft({ serviceCenterPhotoUrls })
            if (errors.serviceCenterPhotoUrls) {
              setErrors((x) => ({ ...x, serviceCenterPhotoUrls: undefined }))
            }
          }}
          onLogoChange={(logoUrl) => updateDraft({ logoUrl })}
        />
      )}

      {step === 6 && (
        <BusinessSetupReferralSource
          value={draft.referralSource}
          error={errors.referralSource}
          onChange={(referralSource) => {
            updateDraft({ referralSource })
            if (errors.referralSource) setErrors((x) => ({ ...x, referralSource: undefined }))
          }}
        />
      )}

      {step === 7 && (
        <>
          <p className="bs-setup__eyebrow">Account setup</p>
          <div className="bs-setup__form">
            <div className={`bs-setup__field ${errors.phone ? 'bs-setup__field--error' : ''}`}>
              <label htmlFor="bs-phone">Business phone</label>
              <input
                id="bs-phone"
                type="tel"
                placeholder="+94 77 000 0000"
                value={draft.phone}
                onChange={(e) => {
                  updateDraft({ phone: e.target.value })
                  if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }))
                }}
              />
              {errors.phone && <p className="bs-setup__error">{errors.phone}</p>}
            </div>
            <OpeningHoursSelector
              showHeader
              variant="setup"
              value={draft.openingHours}
              error={errors.openingHours}
              onChange={(openingHours) => {
                updateDraft({
                  openingHours,
                  openingHoursNote: formatOpeningHoursNote(openingHours),
                })
                if (errors.openingHours) setErrors((x) => ({ ...x, openingHours: undefined }))
              }}
            />
          </div>
        </>
      )}

      {step === 8 && (
        <>
          <p className="bs-setup__eyebrow">Account setup</p>
          <h1 className="bs-setup__title">Review and go live</h1>
          <p className="bs-setup__lead">
            Check your details below. You can update them anytime from your business settings.
          </p>
          <dl className="bs-setup__review">
            <dt>Business name</dt>
            <dd>{draft.businessName}</dd>
            {draft.website && (
              <>
                <dt>Website</dt>
                <dd>{draft.website}</dd>
              </>
            )}
            <dt>Categories</dt>
            <dd>
              {formatCategorySelection(draft.primaryCategoryId, draft.relatedCategoryIds)}
            </dd>
            <dt>Service type</dt>
            <dd>{getServiceLocationLabel(draft.serviceLocationType)}</dd>
            {draft.serviceLocationType !== 'virtual' && (
              <>
                <dt>Location</dt>
                <dd>
                  {[draft.city, draft.district, draft.province.replace(/\s+Province$/, '')]
                    .filter(Boolean)
                    .join(', ') || '—'}
                </dd>
                {draft.googleMapsUrl && (
                  <>
                    <dt>Google Maps</dt>
                    <dd className="break-all">{draft.googleMapsUrl}</dd>
                  </>
                )}
              </>
            )}
            <dt>Business logo</dt>
            <dd>
              {draft.logoUrl ? (
                <img src={draft.logoUrl} alt="" className="bs-setup__review-logo" />
              ) : (
                '—'
              )}
            </dd>
            <dt>Service center photos</dt>
            <dd>
              {draft.serviceCenterPhotoUrls.length > 0 ? (
                <div className="bs-setup__review-photo-grid">
                  {draft.serviceCenterPhotoUrls.map((url, index) => (
                    <img
                      key={`${url}-${index}`}
                      src={url}
                      alt={index === 0 ? 'Service center cover' : `Service center ${index + 1}`}
                      className="bs-setup__review-photo"
                    />
                  ))}
                </div>
              ) : (
                '—'
              )}
            </dd>
            <dt>Heard about us</dt>
            <dd>{getReferralSourceLabel(draft.referralSource)}</dd>
            <dt>Phone</dt>
            <dd>{draft.phone}</dd>
            <dt>Hours</dt>
            <dd>{formatOpeningHoursSummary(draft.openingHours)}</dd>
          </dl>
        </>
      )}
    </BusinessSetupShell>
  )
}
