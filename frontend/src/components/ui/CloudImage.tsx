import { useState } from 'react'
import { ImageIcon } from 'lucide-react'
import { normalizeMediaUrl } from '../../lib/cloudMedia'

type Props = {
  src: string
  alt?: string
  className?: string
  fallbackClassName?: string
}

export function CloudImage({ src, alt = '', className = '', fallbackClassName = '' }: Props) {
  const [failed, setFailed] = useState(false)
  const normalized = normalizeMediaUrl(src)

  if (!normalized || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-brand-gray-100 text-brand-gray-400 ${fallbackClassName}`.trim()}
        aria-hidden={!alt}
      >
        <ImageIcon className="h-6 w-6" strokeWidth={1.25} />
      </div>
    )
  }

  return (
    <img
      src={normalized}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => {
        console.error('[CloudImage] Failed to load image preview:', normalized)
        setFailed(true)
      }}
    />
  )
}
