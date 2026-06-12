import type { CSSProperties, ReactNode } from 'react'
import { useReveal } from './useReveal'

type Props = {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'section' | 'article' | 'li'
  id?: string
}

export function Reveal({ children, className = '', delay = 0, as: Tag = 'div', id }: Props) {
  const { ref, visible } = useReveal<HTMLElement>()
  const style = { '--fb-reveal-delay': `${delay}ms` } as CSSProperties

  return (
    <Tag
      ref={ref as never}
      id={id}
      className={`fb-reveal ${visible ? 'fb-reveal--visible' : ''} ${className}`.trim()}
      style={style}
    >
      {children}
    </Tag>
  )
}
