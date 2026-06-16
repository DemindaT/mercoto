import { useCallback, useState } from 'react'
import {
  deleteCloudMedia,
  filterCloudMediaUrls,
  isCloudMediaUrl,
  replaceBusinessGalleryPhoto,
  uploadBusinessGalleryPhoto,
} from '../lib/cloudMedia'

type Options = {
  photoUrls: string[]
  onChange: (photoUrls: string[]) => void
  businessId?: string
  maxPhotos: number
}

export function useCloudPhotoGallery({
  photoUrls,
  onChange,
  businessId,
  maxPhotos,
}: Options) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const binding =
    businessId
      ? {
          entityType: 'business' as const,
          entityId: businessId,
          field: 'photoUrls',
          businessId,
        }
      : undefined

  const uploadFiles = useCallback(
    async (files: File[], replaceIndex: number | null) => {
      setError(null)
      const images = files.filter((f) => f.type.startsWith('image/'))
      if (images.length === 0) return

      setUploading(true)
      try {
        if (replaceIndex !== null) {
          const file = images[0]
          if (!file) return
          const existing = photoUrls[replaceIndex]
          let nextUrl: string
          if (businessId && existing && isCloudMediaUrl(existing)) {
            nextUrl = await replaceBusinessGalleryPhoto(file, businessId, existing)
          } else if (businessId) {
            nextUrl = await uploadBusinessGalleryPhoto(file, businessId)
          } else {
            throw new Error('Sign in and finish business setup before uploading photos.')
          }
          const updated = [...photoUrls]
          updated[replaceIndex] = nextUrl
          onChange(filterCloudMediaUrls(updated))
          return
        }

        const slotsLeft = maxPhotos - photoUrls.length
        const batch = images.slice(0, slotsLeft)
        if (!businessId) {
          throw new Error('Sign in and finish business setup before uploading photos.')
        }

        const uploaded: string[] = []
        for (const file of batch) {
          uploaded.push(await uploadBusinessGalleryPhoto(file, businessId))
        }
        onChange(filterCloudMediaUrls([...photoUrls, ...uploaded]))
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Photo upload failed'
        setError(message)
        console.error('[cloudMedia] gallery upload failed', err)
      } finally {
        setUploading(false)
      }
    },
    [businessId, maxPhotos, onChange, photoUrls],
  )

  const removeAt = useCallback(
    async (index: number) => {
      setError(null)
      const url = photoUrls[index]
      try {
        if (url && isCloudMediaUrl(url)) {
          await deleteCloudMedia(url, binding)
        }
        onChange(photoUrls.filter((_, i) => i !== index))
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not delete photo'
        setError(message)
        console.error('[cloudMedia] gallery delete failed', err)
      }
    },
    [binding, onChange, photoUrls],
  )

  return { uploading, error, uploadFiles, removeAt }
}
