import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { BusinessJoinShell } from '../../components/business-join/BusinessJoinShell'
import {
  FOR_BUSINESS_CHOOSE_PATH,
  setBusinessAccountChoice,
} from '../../lib/businessAccount'
import {
  JOIN_REQUEST_MESSAGE_MAX,
  searchJoinableBusinesses,
  type JoinableBusiness,
} from '../../data/businessJoin'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import '../../business-setup/business-setup.css'

export function ForBusinessJoinPage() {
  const navigate = useNavigate()
  const { ready } = useRequireAuth('/for-business/join')
  const [step, setStep] = useState(1)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<JoinableBusiness | null>(null)
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  const results = useMemo(() => searchJoinableBusinesses(query), [query])

  if (!ready) return null

  const onClose = () => {
    navigate(FOR_BUSINESS_CHOOSE_PATH)
  }

  const onContinue = () => {
    if (step === 1) {
      if (!selected) return
      setStep(2)
      return
    }
    setSent(true)
  }

  const onBack = () => {
    if (step === 2) setStep(1)
  }

  if (sent && selected) {
    return (
      <div className="bs-setup">
        <main className="bs-setup__main bs-join__main bs-join__main--center">
          <h1 className="bs-join__title">Request sent</h1>
          <p className="bs-join__lead">
            Your request to join <strong className="text-white">{selected.name}</strong> was sent.
            The business owner will review it and get back to you.
          </p>
          <button
            type="button"
            className="bs-setup__continue mx-auto mt-10"
            onClick={() => navigate('/for-business')}
          >
            Back to For Business
          </button>
        </main>
      </div>
    )
  }

  return (
    <BusinessJoinShell
      step={step}
      onContinue={onContinue}
      onBack={step > 1 ? onBack : undefined}
      onClose={onClose}
      continueDisabled={step === 1 && !selected}
      continueLabel={step === 1 ? 'Continue' : 'Send request'}
    >
      {step === 1 ? (
        <div className="bs-join__step">
          <h1 className="bs-join__title">Search for a business</h1>
          <p className="bs-join__lead">
            Find a business on Mercoto to request login access to their workspace.
          </p>

          <label className="bs-join__search">
            <Search className="bs-join__search-icon" strokeWidth={2} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a business in Sri Lanka"
              autoComplete="off"
            />
          </label>

          <ul className="bs-join__results" role="listbox" aria-label="Businesses">
            {results.length === 0 ? (
              <li className="bs-join__empty">No businesses match your search. Try another name.</li>
            ) : (
              results.map((business) => {
                const active = selected?.id === business.id
                return (
                  <li key={business.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={`bs-join__result ${active ? 'bs-join__result--active' : ''}`}
                      onClick={() => {
                        setSelected(business)
                        setBusinessAccountChoice('join')
                      }}
                    >
                      <img src={business.imageUrl} alt="" className="bs-join__result-img" />
                      <span className="min-w-0 text-left">
                        <span className="bs-join__result-name">{business.name}</span>
                        <span className="bs-join__result-meta">
                          {business.location} · {business.rating} ★ ({business.reviewCount})
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })
            )}
          </ul>
        </div>
      ) : (
        selected && (
          <div className="bs-join__step">
            <h1 className="bs-join__title">Send a request to join {selected.name}</h1>

            <div className="bs-join__message-field">
              <div className="bs-join__message-label">
                <label htmlFor="join-message">Add a message (Optional)</label>
                <span aria-live="polite">
                  {message.length}/{JOIN_REQUEST_MESSAGE_MAX}
                </span>
              </div>
              <textarea
                id="join-message"
                rows={5}
                value={message}
                maxLength={JOIN_REQUEST_MESSAGE_MAX}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Introduce yourself and your role at the business"
              />
            </div>
          </div>
        )
      )}
    </BusinessJoinShell>
  )
}
