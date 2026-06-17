import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Car, FileText, User } from 'lucide-react'
import { SentQuotePreviewModal } from '../../components/business/quotes/SentQuotePreviewModal'
import { QuoteBuilder } from '../../components/business/operations/QuoteBuilder'
import type { DigitalQuotePayload } from '../../components/business/operations/QuoteBuilder'
import { useToast } from '../../components/ui/ToastProvider'
import { useBusiness } from '../../context/BusinessContext'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import { QUOTE_JOB_TYPES } from '../../data/flows'
import type { QuoteRequest } from '../../data/flows'
import { getQuoteJobTypeLabel } from '../../data/flows'
import { toApiDigitalQuote } from '../../lib/quoteDigitalApi'
import '../../business/business-quotes.css'

function buildSentQuote(
  base: {
    id: string
    businessId: string
    businessName: string
    businessImageUrl?: string
    vehicleLabel: string
    description: string
    jobType?: string
  },
  payload: DigitalQuotePayload,
): QuoteRequest {
  const sentAt = new Date().toISOString()
  return {
    id: base.id,
    businessId: base.businessId,
    businessName: base.businessName,
    businessImageUrl: base.businessImageUrl ?? '',
    vehicleLabel: base.vehicleLabel,
    jobType: base.jobType ? (base.jobType as QuoteRequest['jobType']) : undefined,
    description: base.description,
    photoUrls: [],
    status: 'bid_received',
    createdAt: sentAt,
    bidAmount: payload.grandTotal,
    bidNote: `Digital quote with ${payload.lineItems.length} line item(s).`,
    digitalQuote: {
      lineItems: payload.lineItems,
      subtotal: payload.subtotal,
      tax: payload.tax,
      taxRate: payload.taxRate,
      discountAmount: payload.discountAmount,
      discountType: payload.discountType,
      discountValue: payload.discountValue,
      grandTotal: payload.grandTotal,
      invoiceNotes: payload.invoiceNotes,
      sentAt,
      validUntil: payload.validUntil,
    },
  }
}

export function BusinessCreateQuotePage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { profile, clients, createAndSendQuote } = useBusiness()

  const [vehicleLabel, setVehicleLabel] = useState('')
  const [jobType, setJobType] = useState<string>('')
  const [description, setDescription] = useState('')
  const [clientId, setClientId] = useState('')
  const [previewQuote, setPreviewQuote] = useState<QuoteRequest | null>(null)
  const [sending, setSending] = useState(false)

  const businessId = profile?.id ?? ''
  const businessName = profile?.name ?? 'Your business'
  const businessImageUrl = profile?.logoUrl ?? ''

  const canBuild = vehicleLabel.trim().length > 0 && description.trim().length > 0

  const requestDescription = useMemo(() => {
    const body = description.trim()
    if (!jobType) return body
    const job = getQuoteJobTypeLabel(jobType)
    return body.toLowerCase().startsWith(job.toLowerCase()) ? body : `${job} — ${body}`
  }, [description, jobType])

  const closePreview = () => {
    setPreviewQuote(null)
    navigate(`${BUSINESS_DASHBOARD_PATH}/quotes?filter=sent`)
  }

  return (
    <div className="biz-create-quote-page">
      <header className="biz-create-quote-page__header">
        <div className="biz-create-quote-page__header-copy">
          <p className="biz-create-quote-page__eyebrow">New quote</p>
          <h1 className="biz-create-quote-page__title">Create a quotation</h1>
          <p className="biz-create-quote-page__sub">Line items, tax, and discounts on the right.</p>
        </div>
        <Link
          to={`${BUSINESS_DASHBOARD_PATH}/quotes`}
          className="biz-quotes__cta biz-quotes__cta--ghost biz-create-quote-page__back"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to quotes
        </Link>
      </header>

      <div className="biz-create-quote-page__layout">
        <section className="biz-create-quote-page__panel biz-create-quote-page__panel--details">
          <div className="biz-create-quote-page__panel-head">
            <Car className="h-5 w-5" aria-hidden />
            <div>
              <h2>Customer &amp; job</h2>
              <p>Vehicle and work details</p>
            </div>
          </div>

          <div className="biz-create-quote-page__fields">
            <div className="biz-create-quote-page__field">
              <label htmlFor="create-quote-vehicle">Vehicle / plate</label>
              <input
                id="create-quote-vehicle"
                type="text"
                value={vehicleLabel}
                onChange={(e) => setVehicleLabel(e.target.value)}
                placeholder="Toyota Axio · CAB-3491"
                className="biz-create-quote-page__input"
              />
            </div>

            <div className="biz-create-quote-page__field">
              <label htmlFor="create-quote-job">Service type</label>
              <select
                id="create-quote-job"
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="biz-create-quote-page__input"
              >
                <option value="">Not specified</option>
                {QUOTE_JOB_TYPES.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="biz-create-quote-page__field biz-create-quote-page__field--full">
              <label htmlFor="create-quote-desc">
                <FileText className="h-3.5 w-3.5" aria-hidden />
                Work description
              </label>
              <textarea
                id="create-quote-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the work, parts, and scope for the customer…"
                className="biz-create-quote-page__textarea"
                rows={4}
              />
            </div>

            <div className="biz-create-quote-page__field biz-create-quote-page__field--full">
              <label htmlFor="create-quote-client">
                <User className="h-3.5 w-3.5" aria-hidden />
                Client (optional)
              </label>
              <select
                id="create-quote-client"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="biz-create-quote-page__input"
              >
                <option value="">Walk-in / no client linked</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="biz-create-quote-page__panel biz-create-quote-page__panel--builder">
          {canBuild ? (
            <QuoteBuilder
              compact
              showSummary={false}
              showPricingControls
              sendLabel="Save & send quote"
              request={{
                vehicleLabel: vehicleLabel.trim(),
                jobTypeLabel: getQuoteJobTypeLabel(jobType || undefined),
                description: requestDescription,
                photoUrls: [],
              }}
              onSend={(payload) => {
                if (!businessId || sending) return
                setSending(true)
                void (async () => {
                  try {
                    const created = await createAndSendQuote({
                      clientId: clientId || undefined,
                      vehicleLabel: vehicleLabel.trim(),
                      description: requestDescription,
                      bidAmount: payload.grandTotal,
                      lineItems: payload.lineItems.map((item) => ({
                        description: item.description,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                      })),
                      digitalQuote: toApiDigitalQuote(jobType || undefined, payload, {
                        logoUrl: profile?.logoUrl,
                        address: profile?.address,
                        city: profile?.city,
                        district: profile?.district,
                        phone: profile?.phone,
                      }),
                    })
                    if (!created) {
                      toast.error('Could not save quote')
                      return
                    }
                    setPreviewQuote(
                      buildSentQuote(
                        {
                          id: created.id,
                          businessId,
                          businessName,
                          businessImageUrl,
                          vehicleLabel: vehicleLabel.trim(),
                          description: requestDescription,
                          jobType,
                        },
                        payload,
                      ),
                    )
                    toast.success('Quote sent', { message: 'You can download or share it now.' })
                  } catch (err) {
                    toast.error('Could not save quote', {
                      message: err instanceof Error ? err.message : 'Please try again.',
                    })
                  } finally {
                    setSending(false)
                  }
                })()
              }}
            />
          ) : (
            <div className="biz-create-quote-page__placeholder">
              <FileText className="h-9 w-9" strokeWidth={1.25} aria-hidden />
              <h3>Add customer details first</h3>
              <p>Enter a vehicle and work description on the left to unlock line items, tax, and discounts.</p>
            </div>
          )}
        </section>
      </div>

      <SentQuotePreviewModal
        open={!!previewQuote}
        quote={previewQuote}
        workshopName={businessName}
        onClose={closePreview}
        showShareActions
      />
    </div>
  )
}
