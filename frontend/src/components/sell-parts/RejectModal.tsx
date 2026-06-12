import { useState } from 'react'

type Props = {
  open: boolean
  listingTitle: string
  onClose: () => void
  onConfirm: (reason: string) => void
  loading?: boolean
}

export function RejectModal({ open, listingTitle, onClose, onConfirm, loading }: Props) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  if (!open) return null

  const submit = () => {
    if (!reason.trim()) {
      setError('Please provide a rejection reason')
      return
    }
    setError('')
    onConfirm(reason.trim())
  }

  return (
    <div className="sp-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="sp-modal-sheet flex flex-col"
        role="dialog"
        aria-labelledby="reject-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="reject-title" className="sp-heading sp-heading--md">
          Reject listing
        </h2>
        <p className="sp-micro mt-1 line-clamp-2">{listingTitle}</p>

        <div className={`sp-field mt-6 ${error ? 'sp-field--error' : ''}`}>
          <textarea
            id="reject-reason"
            className="sp-field__textarea"
            placeholder=" "
            value={reason}
            onChange={(e) => {
              setReason(e.target.value)
              if (error) setError('')
            }}
          />
          <label htmlFor="reject-reason" className="sp-field__label">
            Reason for rejection
          </label>
          {error && <p className="sp-field__error">{error}</p>}
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-8">
          <button
            type="button"
            className={`sp-btn-outline w-full ${loading ? 'opacity-50' : ''}`}
            disabled={loading}
            onClick={submit}
          >
            Confirm rejection
          </button>
          <button type="button" className="sp-micro py-2 font-semibold hover:text-black" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
