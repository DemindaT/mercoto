import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useToast } from '../../ui/ToastProvider'
import type { AddBusinessClientInput } from '../../../context/BusinessContext'
import '../../../business/business-catalog.css'

type Props = {
  open: boolean
  onClose: () => void
  onSave: (input: AddBusinessClientInput) => void
}

const NAME_MAX = 120

export function ClientEditorSheet({ open, onClose, onSave }: Props) {
  const toast = useToast()
  const [visible, setVisible] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [registration, setRegistration] = useState('')

  useEffect(() => {
    if (!open) {
      setVisible(false)
      document.documentElement.style.overflow = ''
      return
    }

    document.documentElement.style.overflow = 'hidden'
    setName('')
    setEmail('')
    setPhone('')
    setMake('')
    setModel('')
    setRegistration('')
    const frame = requestAnimationFrame(() => setVisible(true))
    return () => {
      cancelAnimationFrame(frame)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const handleSave = () => {
    if (!name.trim()) {
      toast.error('Client name is required', {
        message: 'Enter the client’s full name before saving.',
      })
      return
    }
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error('Invalid email address', {
        message: 'Check the email format or leave it empty.',
      })
      return
    }
    onSave({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      vehicle:
        make.trim() || model.trim() || registration.trim()
          ? { make, model, registration }
          : undefined,
    })
  }

  return createPortal(
    <div
      className={`biz-service-sheet ${visible ? 'biz-service-sheet--visible' : ''}`}
      role="presentation"
    >
      <div
        className="biz-service-sheet__scrim"
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onClose()
        }}
        role="button"
        tabIndex={-1}
        aria-label="Close"
      />
      <div
        className="biz-service-sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-sheet-title"
      >
        <header className="biz-service-sheet__head">
          <div className="biz-service-sheet__head-inner">
            <button type="button" className="biz-service-sheet__close" onClick={onClose} aria-label="Close">
              <X className="h-6 w-6" />
            </button>
            <h2 id="client-sheet-title" className="biz-service-sheet__title">
              New client
            </h2>
            <button type="button" className="biz-service-sheet__save" onClick={handleSave}>
              Save
            </button>
          </div>
        </header>

        <div className="biz-service-sheet__body">
          <div className="biz-service-sheet__content">
            <section className="biz-service-sheet__section">
              <h3 className="biz-service-sheet__section-title">Client details</h3>

              <div className="biz-service-sheet__field">
                <div className="biz-service-sheet__label-row">
                  <label htmlFor="client-name">Full name</label>
                  <span className="biz-service-sheet__count">
                    {name.length}/{NAME_MAX}
                  </span>
                </div>
                <input
                  id="client-name"
                  className="biz-service-sheet__input"
                  value={name}
                  maxLength={NAME_MAX}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jack Doe"
                  autoFocus
                />
              </div>

              <div className="biz-service-sheet__row biz-service-sheet__row--compact">
                <div className="biz-service-sheet__field">
                  <label htmlFor="client-email">Email</label>
                  <input
                    id="client-email"
                    type="email"
                    className="biz-service-sheet__input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jack@example.com"
                  />
                </div>
                <div className="biz-service-sheet__field">
                  <label htmlFor="client-phone">Mobile number</label>
                  <input
                    id="client-phone"
                    type="tel"
                    className="biz-service-sheet__input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                  />
                </div>
              </div>
            </section>

            <section className="biz-service-sheet__section">
              <h3 className="biz-service-sheet__section-title">Vehicle (optional)</h3>

              <div className="biz-service-sheet__row biz-service-sheet__row--compact">
                <div className="biz-service-sheet__field">
                  <label htmlFor="client-make">Make</label>
                  <input
                    id="client-make"
                    className="biz-service-sheet__input"
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    placeholder="Toyota"
                  />
                </div>
                <div className="biz-service-sheet__field">
                  <label htmlFor="client-model">Model</label>
                  <input
                    id="client-model"
                    className="biz-service-sheet__input"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Corolla"
                  />
                </div>
              </div>

              <div className="biz-service-sheet__field">
                <label htmlFor="client-reg">Registration</label>
                <input
                  id="client-reg"
                  className="biz-service-sheet__input"
                  value={registration}
                  onChange={(e) => setRegistration(e.target.value)}
                  placeholder="CAB-1234"
                />
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
