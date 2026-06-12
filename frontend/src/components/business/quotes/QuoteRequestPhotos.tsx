import { useState } from 'react'
import { ImageIcon } from 'lucide-react'

type Props = {
  photoUrls: string[]
  size?: 'sm' | 'md'
  className?: string
}

function QuotePhoto({ url, index }: { url: string; index: number }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div className="biz-quotes__photo biz-quotes__photo--broken">
        <ImageIcon className="h-6 w-6" strokeWidth={1.25} aria-hidden />
        <span>Photo {index + 1}</span>
      </div>
    )
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="biz-quotes__photo"
    >
      <img
        src={url}
        alt={`Customer upload ${index + 1}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </a>
  )
}

export function QuoteRequestPhotos({ photoUrls, size = 'md', className = '' }: Props) {
  if (photoUrls.length === 0) return null

  return (
    <div className={`biz-quotes__photos ${size === 'sm' ? 'biz-quotes__photos--sm' : ''} ${className}`.trim()}>
      {photoUrls.map((url, i) => (
        <QuotePhoto key={`${url}-${i}`} url={url} index={i} />
      ))}
    </div>
  )
}
