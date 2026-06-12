import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BusinessPaymentSettings } from '../../components/business/operations/BusinessPaymentSettings'
import { useToast } from '../../components/ui/ToastProvider'
import { useBusiness } from '../../context/BusinessContext'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'

export function BusinessSettingsPage() {
  const { profile, setServiceBayCount } = useBusiness()
  const toast = useToast()
  const [bays, setBays] = useState(String(profile?.serviceBayCount ?? 4))

  useEffect(() => {
    if (profile) setBays(String(profile.serviceBayCount))
  }, [profile?.serviceBayCount])

  const save = () => {
    const n = Number.parseInt(bays, 10)
    if (!Number.isFinite(n) || n < 1 || n > 12) {
      toast.error('Invalid bay count', {
        message: 'Enter a number between 1 and 12.',
      })
      return
    }
    setServiceBayCount(n)
    toast.success('Settings saved', {
      message: `Service bay count set to ${n}.`,
    })
  }

  return (
    <>
      <h1 className="business-page-title">Settings</h1>
      <p className="business-page-desc">Venue profile and concurrent appointment capacity.</p>
      <section className="max-w-md rounded-[var(--biz-radius)] border border-[var(--biz-border)] bg-[var(--biz-surface)] p-5">
        <h2 className="font-semibold">Concurrent capacity</h2>
        <p className="mt-1 text-sm text-[var(--biz-muted)]">
          Number of service bays (hoists). Each time slot allows up to this many overlapping
          appointments in the planner.
        </p>
        <div className="biz-field mt-4">
          <label htmlFor="bay-count">Service bay count</label>
          <input
            id="bay-count"
            type="number"
            min={1}
            max={12}
            value={bays}
            onChange={(e) => setBays(e.target.value)}
          />
        </div>
        <button type="button" className="biz-btn biz-btn--accent mt-2" onClick={save}>
          Save
        </button>
      </section>
      {profile && (
        <section className="mt-6 max-w-md rounded-[var(--biz-radius)] border border-[var(--biz-border)] bg-[var(--biz-surface)] p-5">
          <h2 className="font-semibold">Venue profile</h2>
          <p className="mt-2 text-sm">{profile.name}</p>
          <p className="text-sm text-[var(--biz-muted)]">{profile.addressLine}</p>
        </section>
      )}

      <BusinessPaymentSettings />

      <p className="mt-4 text-sm text-[var(--biz-muted)]">
        <Link
          to={`${BUSINESS_DASHBOARD_PATH}/invoice-preview`}
          className="font-semibold text-[var(--biz-accent-hover)] hover:underline"
        >
          Preview customer invoice on phone →
        </Link>
      </p>
    </>
  )
}
