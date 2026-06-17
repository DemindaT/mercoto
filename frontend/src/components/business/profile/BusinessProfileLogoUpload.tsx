import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, Loader2, X } from 'lucide-react'
import { CloudImage } from '../../ui/CloudImage'
import {
  deleteCloudMedia,
  isCloudMediaUrl,
  replaceBusinessLogo,
  uploadBusinessLogo,
} from '../../../lib/cloudMedia'

type Props = {
  logoUrl: string
  businessId?: string
  onChange: (logoUrl: string) => void
}

export function BusinessProfileLogoUpload({
  logoUrl,
  businessId,
  onChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const openPicker = () => {
    if (!businessId || uploading) return
    inputRef.current?.click()
  }

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file?.type.startsWith('image/') || !businessId) return

    void (async () => {
      setUploading(true)
      setError('')
      try {
        const nextUrl = logoUrl && isCloudMediaUrl(logoUrl)
          ? await replaceBusinessLogo(file, businessId, logoUrl)
          : await uploadBusinessLogo(file, businessId)
        onChange(nextUrl)
      } catch (err) {
        console.error('[BusinessProfileLogoUpload] upload failed', err)
        setError('Logo upload failed. Try again.')
      } finally {
        setUploading(false)
      }
    })()
  }

  const removeLogo = () => {
    if (!logoUrl || uploading) return

    void (async () => {
      setUploading(true)
      setError('')
      try {
        if (businessId && isCloudMediaUrl(logoUrl)) {
          await deleteCloudMedia(logoUrl, {
            entityType: 'business',
            entityId: businessId,
            field: 'logoUrl',
            businessId,
          })
        }
        onChange('')
      } catch (err) {
        console.error('[BusinessProfileLogoUpload] remove failed', err)
        setError('Could not remove logo. Try again.')
      } finally {
        setUploading(false)
      }
    })()
  }

  return (
    <div className="biz-profile-logo">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={onFile}
        disabled={uploading || !businessId}
      />

      {!businessId && (
        <p className="text-sm text-[var(--biz-muted)]">
          Save your business account first to upload a logo.
        </p>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {logoUrl ? (
        <div className="biz-profile-logo__preview">
          <CloudImage
            src={logoUrl}
            alt=""
            className="biz-profile-logo__image"
            fallbackClassName="biz-profile-logo__image"
          />
          <div className="biz-profile-logo__actions">
            <button
              type="button"
              className="biz-btn biz-btn--ghost"
              onClick={openPicker}
              disabled={uploading || !businessId}
            >
              Replace
            </button>
            <button
              type="button"
              className="biz-profile-logo__remove"
              aria-label="Remove logo"
              onClick={removeLogo}
              disabled={uploading}
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="biz-profile-logo__dropzone"
          onClick={openPicker}
          disabled={uploading || !businessId}
        >
          {uploading ? (
            <Loader2 className="h-7 w-7 animate-spin text-[var(--biz-accent-hover)]" aria-hidden />
          ) : (
            <ImagePlus className="h-7 w-7 text-[var(--biz-accent-hover)]" strokeWidth={1.5} aria-hidden />
          )}
          <span className="font-semibold text-[var(--biz-text)]">Upload your logo</span>
          <span className="text-sm text-[var(--biz-muted)]">Square PNG or JPG · Shown on quotes</span>
        </button>
      )}

      {!logoUrl && (
        <span className="biz-profile-logo__hint">Optional — recommended for quotes</span>
      )}
    </div>
  )
}
