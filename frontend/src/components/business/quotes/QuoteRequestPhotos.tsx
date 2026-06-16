import { CloudImage } from '../../ui/CloudImage'

type Props = {
  photoUrls: string[]
  size?: 'sm' | 'md'
  className?: string
}

function QuotePhoto({ url, index }: { url: string; index: number }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="biz-quotes__photo">
      <CloudImage
        src={url}
        alt={`Customer upload ${index + 1}`}
        className="h-full w-full object-cover"
        fallbackClassName="biz-quotes__photo biz-quotes__photo--broken h-full w-full flex-col gap-1 text-xs"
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
