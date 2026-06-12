import { useRef, type ChangeEvent } from 'react'
import { ImagePlus, Plus, X } from 'lucide-react'
import { MAX_SERVICE_CENTER_PHOTOS } from '../../../data/businessSetup'
import { readImageFilesAsDataUrls } from '../../../lib/imageFiles'

type Props = {
  photoUrls: string[]
  onChange: (photoUrls: string[]) => void
}

export function BusinessProfilePhotoGallery({ photoUrls, onChange }: Props) {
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
    <div className="biz-profile-photos">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={onFile}
      />

      {photoUrls.length === 0 ? (
        <button type="button" className="biz-profile-photos__dropzone" onClick={() => openPicker(null)}>
          <ImagePlus className="h-8 w-8 text-[var(--biz-accent-hover)]" strokeWidth={1.5} aria-hidden />
          <span className="font-semibold text-[var(--biz-text)]">Upload service center photos</span>
          <span className="text-sm text-[var(--biz-muted)]">
            JPG or PNG · Up to {MAX_SERVICE_CENTER_PHOTOS} images
          </span>
        </button>
      ) : (
        <div className="biz-profile-photos__grid">
          {photoUrls.map((url, index) => (
            <div key={`${url}-${index}`} className="biz-profile-photos__tile">
              <img src={url} alt={index === 0 ? 'Cover photo' : `Service center ${index + 1}`} />
              {index === 0 && <span className="biz-profile-photos__cover">Cover</span>}
              <div className="biz-profile-photos__actions">
                <button type="button" className="biz-btn biz-btn--ghost" onClick={() => openPicker(index)}>
                  Replace
                </button>
                <button
                  type="button"
                  className="biz-profile-photos__remove"
                  aria-label="Remove photo"
                  onClick={() => removeAt(index)}
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          ))}

          {canAddMore && (
            <button type="button" className="biz-profile-photos__add" onClick={() => openPicker(null)}>
              <Plus className="h-6 w-6" strokeWidth={1.5} aria-hidden />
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
