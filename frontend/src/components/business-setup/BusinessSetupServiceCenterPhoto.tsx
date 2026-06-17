import { useRef, type ChangeEvent } from 'react'
import { Camera, ImagePlus, Loader2, Plus, X } from 'lucide-react'
import { MAX_SERVICE_CENTER_PHOTOS } from '../../data/businessSetup'
import { useCloudPhotoGallery } from '../../hooks/useCloudPhotoGallery'
import { useOwnedBusinessId } from '../../hooks/useOwnedBusinessId'
import { CloudImage } from '../ui/CloudImage'
import { BusinessProfileLogoUpload } from '../business/profile/BusinessProfileLogoUpload'

type Props = {
  photoUrls: string[]
  logoUrl: string
  error?: string
  onChange: (photoUrls: string[]) => void
  onLogoChange: (logoUrl: string) => void
  businessId?: string
}

export function BusinessSetupServiceCenterPhoto({
  photoUrls,
  logoUrl,
  error,
  onChange,
  onLogoChange,
  businessId: businessIdProp,
}: Props) {
  const ownedBusinessId = useOwnedBusinessId()
  const businessId = businessIdProp ?? ownedBusinessId

  const inputRef = useRef<HTMLInputElement>(null)
  const replaceIndexRef = useRef<number | null>(null)

  const { uploading, error: uploadError, uploadFiles, removeAt } = useCloudPhotoGallery({
    photoUrls,
    onChange,
    businessId,
    maxPhotos: MAX_SERVICE_CENTER_PHOTOS,
  })

  const slotsLeft = MAX_SERVICE_CENTER_PHOTOS - photoUrls.length
  const canAddMore = slotsLeft > 0
  const displayError = error ?? uploadError

  const openPicker = (replaceIndex: number | null = null) => {
    if (!businessId) return
    replaceIndexRef.current = replaceIndex
    if (inputRef.current) {
      inputRef.current.multiple = replaceIndex === null
      inputRef.current.click()
    }
  }

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const replaceIndex = replaceIndexRef.current
    replaceIndexRef.current = null
    const files = e.target.files ? Array.from(e.target.files) : []
    e.target.value = ''
    void uploadFiles(files, replaceIndex)
  }

  return (
    <div className="bs-setup__photo">
      <p className="bs-setup__eyebrow">Account setup</p>
      <h1 className="bs-setup__title">Add your logo and service center photos</h1>
      <p className="bs-setup__lead">
        Upload your business logo for quotes and invoices, plus at least one clear photo of your
        workshop or storefront.
      </p>

      <div className="bs-setup__media">
        <div className="bs-setup__media-logo">
          <p className="bs-setup__media-label">Business logo</p>
          <p className="bs-setup__media-hint">Square image · PNG or JPG · Optional but recommended</p>
          <BusinessProfileLogoUpload
            businessId={businessId}
            logoUrl={logoUrl}
            onChange={onLogoChange}
          />
        </div>

        <div className="bs-setup__media-photos">
          <p className="bs-setup__media-label">Service center photos</p>
          <p className="bs-setup__media-hint">At least 1 required · Up to {MAX_SERVICE_CENTER_PHOTOS}</p>

          <div className={`bs-setup__photo-upload ${displayError ? 'bs-setup__photo-upload--error' : ''}`}>
            <input
              ref={inputRef}
              id="bs-service-photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={onFile}
              disabled={uploading || !businessId}
            />

            {!businessId && (
              <p className="text-sm text-brand-gray-600 mb-3">
                Complete the previous steps so your business account is ready, then upload photos here.
              </p>
            )}

            {photoUrls.length === 0 ? (
              <button
                type="button"
                className="bs-setup__photo-dropzone"
                onClick={() => openPicker(null)}
                disabled={uploading || !businessId}
              >
                <span className="bs-setup__photo-dropzone-icon" aria-hidden>
                  {uploading ? (
                    <Loader2 className="h-8 w-8 animate-spin" strokeWidth={1.5} />
                  ) : (
                    <ImagePlus className="h-8 w-8" strokeWidth={1.5} />
                  )}
                </span>
                <span className="bs-setup__photo-dropzone-title">Upload service center photo</span>
                <span className="bs-setup__photo-dropzone-hint">
                  JPG or PNG · At least 1 required · Up to {MAX_SERVICE_CENTER_PHOTOS}
                </span>
              </button>
            ) : (
              <div className="bs-setup__photo-gallery">
                {photoUrls.map((url, index) => (
                  <div key={`${url}-${index}`} className="bs-setup__photo-tile">
                    <CloudImage src={url} alt="" className="bs-setup__photo-tile-image h-full w-full object-cover" />
                    {index === 0 && <span className="bs-setup__photo-cover-badge">Cover</span>}
                    <div className="bs-setup__photo-tile-actions">
                      <button
                        type="button"
                        className="bs-setup__edit-btn bs-setup__edit-btn--compact"
                        onClick={() => openPicker(index)}
                        disabled={uploading}
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        className="bs-setup__photo-tile-remove"
                        aria-label="Remove photo"
                        onClick={() => void removeAt(index)}
                        disabled={uploading}
                      >
                        <X className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                ))}

                {canAddMore && (
                  <button
                    type="button"
                    className="bs-setup__photo-add-tile"
                    onClick={() => openPicker(null)}
                    disabled={uploading || !businessId}
                  >
                    {uploading ? (
                      <Loader2 className="h-7 w-7 animate-spin" strokeWidth={1.5} aria-hidden />
                    ) : (
                      <Plus className="h-7 w-7" strokeWidth={1.5} aria-hidden />
                    )}
                    <span>Add photo</span>
                    <span className="bs-setup__photo-add-tile-count">
                      {photoUrls.length}/{MAX_SERVICE_CENTER_PHOTOS}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bs-setup__photo-tips">
        <Camera className="h-4 w-4 shrink-0 text-violet-400" aria-hidden />
        <p>
          Keep your logo separate from gallery photos. Use well-lit exterior or interior shots for
          the cover image — avoid blurry or dark images.
        </p>
      </div>

      {displayError && <p className="bs-setup__error mt-3">{displayError}</p>}
    </div>
  )
}
