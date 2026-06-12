import { useRef, type ChangeEvent } from 'react'
import { Camera, ImagePlus, Plus, X } from 'lucide-react'
import { MAX_SERVICE_CENTER_PHOTOS } from '../../data/businessSetup'
import { readImageFilesAsDataUrls } from '../../lib/imageFiles'

type Props = {
  photoUrls: string[]
  error?: string
  onChange: (photoUrls: string[]) => void
}

export function BusinessSetupServiceCenterPhoto({ photoUrls, error, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const replaceIndexRef = useRef<number | null>(null)

  const slotsLeft = MAX_SERVICE_CENTER_PHOTOS - photoUrls.length
  const canAddMore = slotsLeft > 0

  const openPicker = (replaceIndex: number | null = null) => {
    replaceIndexRef.current = replaceIndex
    if (inputRef.current) {
      inputRef.current.multiple = replaceIndex === null
      inputRef.current.click()
    }
  }

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const replaceIndex = replaceIndexRef.current
    replaceIndexRef.current = null
    // Snapshot before resetting the input — the FileList is live
    const files = e.target.files ? Array.from(e.target.files) : []
    e.target.value = ''

    void (async () => {
      if (replaceIndex !== null) {
        const [next] = await readImageFilesAsDataUrls(files, 1)
        if (next) {
          const updated = [...photoUrls]
          updated[replaceIndex] = next
          onChange(updated)
        }
      } else if (photoUrls.length === 0) {
        const added = await readImageFilesAsDataUrls(files, MAX_SERVICE_CENTER_PHOTOS)
        if (added.length) onChange(added)
      } else {
        const added = await readImageFilesAsDataUrls(files, slotsLeft)
        if (added.length) onChange([...photoUrls, ...added])
      }
    })()
  }

  const removeAt = (index: number) => {
    onChange(photoUrls.filter((_, i) => i !== index))
  }

  return (
    <div className="bs-setup__photo">
      <p className="bs-setup__eyebrow">Account setup</p>
      <h1 className="bs-setup__title">Add photos of your service center</h1>
      <p className="bs-setup__lead">
        Upload at least one clear photo of your workshop, storefront, or workspace. Add more
        optional shots so customers know what to expect.
      </p>

      <div className={`bs-setup__photo-upload ${error ? 'bs-setup__photo-upload--error' : ''}`}>
        <input
          ref={inputRef}
          id="bs-service-photo"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={onFile}
        />

        {photoUrls.length === 0 ? (
          <button
            type="button"
            className="bs-setup__photo-dropzone"
            onClick={() => openPicker(null)}
          >
            <span className="bs-setup__photo-dropzone-icon" aria-hidden>
              <ImagePlus className="h-8 w-8" strokeWidth={1.5} />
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
                <img src={url} alt="" className="bs-setup__photo-tile-image" />
                {index === 0 && (
                  <span className="bs-setup__photo-cover-badge">Cover</span>
                )}
                <div className="bs-setup__photo-tile-actions">
                  <button
                    type="button"
                    className="bs-setup__edit-btn bs-setup__edit-btn--compact"
                    onClick={() => openPicker(index)}
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    className="bs-setup__photo-tile-remove"
                    aria-label="Remove photo"
                    onClick={() => removeAt(index)}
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
              >
                <Plus className="h-7 w-7" strokeWidth={1.5} aria-hidden />
                <span>Add photo</span>
                <span className="bs-setup__photo-add-tile-count">
                  {photoUrls.length}/{MAX_SERVICE_CENTER_PHOTOS}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="bs-setup__photo-tips">
        <Camera className="h-4 w-4 shrink-0 text-violet-400" aria-hidden />
        <p>
          The first photo is your cover image. Use well-lit exterior or interior shots — avoid
          blurry or dark images.
        </p>
      </div>

      {error && <p className="bs-setup__error mt-3">{error}</p>}
    </div>
  )
}
