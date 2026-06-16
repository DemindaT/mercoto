import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { api } from '../../api/client'
import { BusinessJoinShell } from '../../components/business-join/BusinessJoinShell'
import { useToast } from '../../components/ui/ToastProvider'
import {
  FOR_BUSINESS_CHOOSE_PATH,
  setBusinessAccountChoice,
} from '../../lib/businessAccount'
import { JOIN_REQUEST_MESSAGE_MAX, type JoinableBusiness } from '../../data/businessJoin'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import '../../business-setup/business-setup.css'

export function ForBusinessJoinPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { ready } = useRequireAuth('/for-business/join')
  const [step, setStep] = useState(1)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<JoinableBusiness | null>(null)
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const [results, setResults] = useState<JoinableBusiness[]>([])
  const [searching, setSearching] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!ready) return

    const trimmed = query.trim()
    if (!trimmed) {
      setResults([])
      setSearching(false)
      return
    }

    setSearching(true)
    const timer = window.setTimeout(() => {
      void api.businesses
        .list({ q: trimmed })
        .then((list) =>
          setResults(
            list.map((b) => ({
              id: b.id,
              name: b.name,
              location: b.location,
              imageUrl: b.imageUrl,
              rating: b.rating,
              reviewCount: b.reviewCount,
            })),
          ),
        )
        .catch((err) => {
          console.error('[ForBusinessJoinPage] search failed:', err)
          setResults([])
        })
        .finally(() => setSearching(false))
    }, 280)

    return () => window.clearTimeout(timer)
  }, [query, ready])

  if (!ready) return null

  const onClose = () => {
    navigate(FOR_BUSINESS_CHOOSE_PATH)
  }

  const onContinue = async () => {
    if (step === 1) {
      if (!selected) return
      setStep(2)
      return
    }
    if (!selected) return

    setSubmitting(true)
    try {
      await api.business.team.submitRequest(selected.id, message.trim())
      setSent(true)
    } catch (err) {
      toast.error('Could not send request', {
        message: err instanceof Error ? err.message : 'Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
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
      continueDisabled={(step === 1 && !selected) || submitting}
      continueLabel={step === 1 ? 'Continue' : submitting ? 'Sending…' : 'Send request'}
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
            {searching ? (
              <li className="bs-join__empty">Searching…</li>
            ) : !query.trim() ? (
              <li className="bs-join__empty">Type a business name to search Mercoto.</li>
            ) : results.length === 0 ? (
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
