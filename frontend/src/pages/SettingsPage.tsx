import { AccountLayout } from '../components/layout/AccountLayout'

export function SettingsPage() {
  return (
    <AccountLayout>
      <div className="pb-16">
        <h1 className="text-2xl font-bold text-brand-black">Settings</h1>
        <p className="mt-2 text-sm text-brand-gray-600">
          Notification preferences for SMS check-in alerts, quote updates, and post-service
          emails.
        </p>
        <ul className="mt-6 space-y-3 text-sm">
          <li className="flex items-center justify-between rounded-xl border border-brand-gray-200 bg-white px-4 py-3">
            <span>Check-in SMS</span>
            <span className="font-semibold text-brand-primary">On</span>
          </li>
          <li className="flex items-center justify-between rounded-xl border border-brand-gray-200 bg-white px-4 py-3">
            <span>Service photo updates</span>
            <span className="font-semibold text-brand-primary">On</span>
          </li>
          <li className="flex items-center justify-between rounded-xl border border-brand-gray-200 bg-white px-4 py-3">
            <span>Quote update alerts</span>
            <span className="font-semibold text-brand-primary">On</span>
          </li>
          <li className="flex items-center justify-between rounded-xl border border-brand-gray-200 bg-white px-4 py-3">
            <span>Post-service rating email</span>
            <span className="font-semibold text-brand-primary">On</span>
          </li>
        </ul>
      </div>
    </AccountLayout>
  )
}
