import { api, type MediaBinding } from '../api/client'

/** True for HTTPS CDN URLs — not blob:, data:, or local object URLs. */
export function isCloudMediaUrl(url: string): boolean {
  return normalizeMediaUrl(url).length > 0
}

export function normalizeMediaUrl(url: string): string {
  const trimmed = url.trim()
  if (!trimmed || trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return ''
  }

  if (trimmed.startsWith('http://')) {
    return `https://${trimmed.slice('http://'.length)}`
  }

  if (trimmed.startsWith('https://')) {
    return trimmed
  }

  return ''
}

export function filterCloudMediaUrls(urls: string[]): string[] {
  return urls.map(normalizeMediaUrl).filter(Boolean)
}

export async function uploadBusinessGalleryPhoto(
  file: File,
  businessId: string,
): Promise<string> {
  const result = await api.media.upload(file, `businesses/${businessId}/gallery`, {
    bucket: 'mercoto-business',
    binding: {
      entityType: 'business',
      entityId: businessId,
      field: 'photoUrls',
      businessId,
    },
  })
  return result.url
}

export async function uploadBusinessLogo(file: File, businessId: string): Promise<string> {
  const result = await api.media.upload(file, `businesses/${businessId}/logo`, {
    bucket: 'mercoto-business',
    binding: {
      entityType: 'business',
      entityId: businessId,
      field: 'logoUrl',
      businessId,
    },
  })
  return result.url
}

export async function replaceBusinessLogo(
  file: File,
  businessId: string,
  existingUrl: string,
): Promise<string> {
  const result = await api.media.replace(
    file,
    `businesses/${businessId}/logo`,
    existingUrl,
    {
      bucket: 'mercoto-business',
      binding: {
        entityType: 'business',
        entityId: businessId,
        field: 'logoUrl',
        businessId,
      },
    },
  )
  return result.url
}

export async function replaceBusinessGalleryPhoto(
  file: File,
  businessId: string,
  existingUrl: string,
): Promise<string> {
  const result = await api.media.replace(
    file,
    `businesses/${businessId}/gallery`,
    existingUrl,
    {
      bucket: 'mercoto-business',
      binding: {
        entityType: 'business',
        entityId: businessId,
        field: 'photoUrls',
        businessId,
      },
    },
  )
  return result.url
}

export async function deleteCloudMedia(url: string, binding?: MediaBinding): Promise<void> {
  if (!isCloudMediaUrl(url)) return
  await api.media.delete(url, binding)
}

export async function uploadUserAvatar(file: File, userId: string): Promise<string> {
  const result = await api.media.upload(file, `users/profiles/${userId}`, {
    bucket: 'mercoto-profiles',
    binding: {
      entityType: 'user',
      entityId: userId,
      field: 'avatar',
    },
  })
  return result.url
}

export async function uploadQuotePhoto(
  file: File,
  quoteId: string,
  businessId: string,
): Promise<string> {
  const result = await api.media.upload(file, `quotes/${quoteId}`, {
    bucket: 'mercoto-quotes',
    binding: {
      entityType: 'quote',
      entityId: quoteId,
      field: 'photoUrls',
      businessId,
    },
  })
  return result.url
}

export async function uploadPendingQuotePhoto(
  file: File,
  userId: string,
): Promise<string> {
  const result = await api.media.upload(file, `quotes/pending/${userId}`, {
    bucket: 'mercoto-quotes',
  })
  return result.url
}

export async function uploadListingPhoto(file: File, userId: string): Promise<string> {
  const result = await api.media.upload(file, `listings/drafts/${userId}`, {
    bucket: 'mercoto-media',
  })
  return result.url
}

export async function uploadStoreLogo(file: File, userId: string): Promise<string> {
  const result = await api.media.upload(file, `stores/logos/${userId}`, {
    bucket: 'mercoto-media',
  })
  return result.url
}
