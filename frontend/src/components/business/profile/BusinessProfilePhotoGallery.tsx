import { useRef, type ChangeEvent } from 'react'
import { ImagePlus, Loader2, Plus, X } from 'lucide-react'
import { MAX_SERVICE_CENTER_PHOTOS } from '../../../data/businessSetup'
import { useCloudPhotoGallery } from '../../../hooks/useCloudPhotoGallery'
import { CloudImage } from '../../ui/CloudImage'

type Props = {
  photoUrls: string[]
  onChange: (photoUrls: string[]) => void
  businessId?: string
}

export function BusinessProfilePhotoGallery({ photoUrls, onChange, businessId }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const replaceIndexRef = useRef<number | null>(null)

  const { uploading, error, uploadFiles, removeAt } = useCloudPhotoGallery({
    photoUrls,
    onChange,
    businessId,
    maxPhotos: MAX_SERVICE_CENTER_PHOTOS,
  })

  const slotsLeft = MAX_SERVICE_CENTER_PHOTOS - photoUrls.length
  const canAddMore = slotsLeft > 0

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
    <div className="biz-profile-photos">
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
          Save your business account first to upload photos to cloud storage.
        </p>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {photoUrls.length === 0 ? (
        <button
          type="button"
          className="biz-profile-photos__dropzone"
          onClick={() => openPicker(null)}
          disabled={uploading || !businessId}
        >
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-[var(--biz-accent-hover)]" aria-hidden />
          ) : (
            <ImagePlus className="h-8 w-8 text-[var(--biz-accent-hover)]" strokeWidth={1.5} aria-hidden />
          )}
          <span className="font-semibold text-[var(--biz-text)]">Upload service center photos</span>
          <span className="text-sm text-[var(--biz-muted)]">
            Stored in Supabase · JPG or PNG · Up to {MAX_SERVICE_CENTER_PHOTOS} images
          </span>
        </button>
      ) : (
        <div className="biz-profile-photos__grid">
          {photoUrls.map((url, index) => (
            <div key={`${url}-${index}`} className="biz-profile-photos__tile">
              <CloudImage
                src={url}
                alt={index === 0 ? 'Cover photo' : `Service center ${index + 1}`}
                className="h-full w-full object-cover"
                fallbackClassName="h-full w-full"
              />
              {index === 0 && <span className="biz-profile-photos__cover">Cover</span>}
              <div className="biz-profile-photos__actions">
                <button
                  type="button"
                  className="biz-btn biz-btn--ghost"
                  onClick={() => openPicker(index)}
                  disabled={uploading}
                >
                  Replace
                </button>
                <button
                  type="button"
                  className="biz-profile-photos__remove"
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
              className="biz-profile-photos__add"
              onClick={() => openPicker(null)}
              disabled={uploading || !businessId}
            >
              {uploading ? (
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
              ) : (
                <Plus className="h-6 w-6" strokeWidth={1.5} aria-hidden />
              )}
              <span>Add photo</span>
              <span className="text-xs text-[var(--biz-muted)]">
                {photoUrls.length}/{MAX_SERVICE_CENTER_PHOTOS}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
