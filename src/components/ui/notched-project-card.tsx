import * as React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

/**
 * Карточка с округлым вырезом в правом нижнем углу обложки, в котором живёт стрелка.
 * Вырез рисуется цветом подложки (`surface`) — на другом фоне передайте его цвет.
 * `cover` — любой ReactNode (фото или нарисованная обложка).
 */
export interface NotchedProjectCardProps {
  to: string
  title: string
  description?: string
  cover: React.ReactNode
  badge?: string
  tags?: string[]
  monochrome?: boolean
  surface?: string
  accent?: string
  accentForeground?: string
  className?: string
}

const DISC = 64
const BLOCK = 80
const FILLET = 28

export function NotchedProjectCard({
  to, title, description, cover, badge, tags = [], monochrome = false,
  surface = 'var(--color-background)', accent = '#b8893a', accentForeground = '#15120f', className,
}: NotchedProjectCardProps) {
  return (
    <Link
      to={to}
      className={cn('group flex flex-col rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background', className)}
    >
      <div className="relative">
        <div
          className={cn(
            'relative aspect-[4/3] overflow-hidden rounded-[28px] bg-muted [&>*]:transition-[filter,scale] [&>*]:duration-500 group-hover:[&>*]:scale-[1.04]',
            monochrome && '[&>*]:grayscale group-hover:[&>*]:grayscale-0 group-focus-visible:[&>*]:grayscale-0',
          )}
        >
          {cover}
        </div>
        {badge && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center pt-4">
            <span className="rounded-full border border-white/40 bg-black/30 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">{badge}</span>
          </div>
        )}
        <div aria-hidden className="absolute bottom-0 right-0" style={{ width: BLOCK, height: BLOCK, borderTopLeftRadius: BLOCK - DISC / 2, background: surface }} />
        {[{ bottom: BLOCK, right: 0 }, { bottom: 0, right: BLOCK }].map((pos, i) => (
          <div
            key={i}
            aria-hidden
            className="absolute"
            style={{ ...pos, width: FILLET, height: FILLET, background: `radial-gradient(circle at top left, transparent ${FILLET - 0.5}px, ${surface} ${FILLET}px)` }}
          />
        ))}
        <span
          aria-hidden
          className="absolute bottom-0 right-0 flex items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-[background-color,color,scale] duration-300 group-hover:scale-105 group-hover:bg-[var(--card-accent)] group-hover:text-[var(--card-accent-fg)]"
          style={{ width: DISC, height: DISC, '--card-accent': accent, '--card-accent-fg': accentForeground } as React.CSSProperties}
        >
          <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
      <h3 className="mt-5 text-2xl font-medium tracking-tight text-foreground">{title}</h3>
      {description && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>}
      {tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {tags.map((t, i) => (
            <li key={`${t}-${i}`} className="rounded-md bg-secondary px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-secondary-foreground">{t}</li>
          ))}
        </ul>
      )}
    </Link>
  )
}

export default NotchedProjectCard
