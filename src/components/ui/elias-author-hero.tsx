/**
 * Elias: редакционный hero (адаптирован под Nota Parfume). Гигантское имя, портрет в арке,
 * 3D-«книга ароматов», письмо-запрос, которое печатает само себя, чернильный сплэш и курсор-прожектор.
 * Контент приходит пропсами (EliasProps). Зависимости: motion, lucide-react.
 */

import { createContext, Fragment, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, SVGProps } from 'react'
import { animate, AnimatePresence, domAnimation, LazyMotion, m, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { MotionStyle, Transition } from 'motion/react'
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react'
import BLOCK_CSS from './elias-author-hero.css?raw'

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ')

/* ------------------------------ Props ------------------------------ */

export interface EliasNavItem { label: string; href: string; active?: boolean }

export interface EliasBook {
  label: string
  title: string
  coverLines: string[]
  topics: string[]
  art: 'sunrise' | 'lamp' | 'path' | 'days'
  colors: { cover: string; type: string; spine: string }
  chapter: string
  chapterTitle: string
  text: string
  href?: string
}

export interface EliasLetter {
  eyebrow: string
  greeting: string
  stamp: string
  postmark: string
  seal: string
  sealing: string
  messages: string[]
  counter: string
}

export interface EliasSocialLink { label: string; href: string }

export interface EliasMotion {
  delays: { nav: number; first: number; last: number; portrait: number; book: number; pad: number; intro: number; socials: number }
  letterStagger: number
  depth: { portrait: number; first: number; last: number }
  letter: { perCharacter: number; pauseAfterPunctuation: number; beforeSeal: number; press: number; sealHold: number }
  bookTilt: number
  bookOpen: number
  bookCycle: number
  spotlight: { radius: number; readyAfter: number }
  cursor: { dot: number; ring: number; disc: number; readLabel: string }
}

export interface EliasSplash {
  drawAt: number
  drawDuration: number
  floodAt: number
  floodDuration: number
  openAt: number
  openDuration: number
  fontTimeout: number
}

type Overrides<T> = { [K in keyof T]?: T[K] extends object ? Partial<T[K]> : T[K] }

export interface EliasProps {
  brand?: { name: string; href: string }
  navLinks?: { left: EliasNavItem[]; right: EliasNavItem[] }
  navCta?: { label: string; href: string }
  navStatus?: { label: string; detail: string }
  name?: { first: string; last: string }
  /** Текст скрытого h1 для SEO; по умолчанию — имя */
  heading?: string
  intro?: { roles: string[]; headline: string[]; description: string }
  portrait?: { src: string; alt: string; width: number; height: number }
  books?: EliasBook[]
  bookCard?: { href: string; open: string; close: string; folio: string }
  letter?: EliasLetter
  socialLinks?: EliasSocialLink[]
  motion?: Overrides<EliasMotion>
  splash?: Partial<EliasSplash>
  reducedMotion?: boolean
  /** Внутренние ссылки (начинаются с «/») уходят сюда, чтобы роутер не перезагружал страницу */
  onNavigate?: (href: string) => void
  className?: string
}

/* ----------------------------- Defaults ----------------------------- */

const EASE = [0.16, 1, 0.3, 1] as const

const DEFAULT_MOTION: EliasMotion = {
  delays: { nav: 0, first: 0.1, last: 0.25, portrait: 0.4, book: 0.6, pad: 0.7, intro: 0.8, socials: 1.15 },
  letterStagger: 0.055,
  depth: { portrait: 14, first: 6, last: 9 },
  letter: { perCharacter: 0.06, pauseAfterPunctuation: 0.36, beforeSeal: 1.4, press: 0.8, sealHold: 4.8 },
  bookTilt: 14,
  bookOpen: 34,
  bookCycle: 3.2,
  spotlight: { radius: 145, readyAfter: 2.1 },
  cursor: { dot: 10, ring: 44, disc: 72, readLabel: 'Открыть' }
}

const DEFAULT_SPLASH: EliasSplash = { drawAt: 0.1, drawDuration: 0.75, floodAt: 0.7, floodDuration: 0.65, openAt: 1.4, openDuration: 0.85, fontTimeout: 1.2 }

const MEDIA = {
  finePointer: '(hover: hover) and (pointer: fine)',
  composition: '(min-width: 1024px) and (min-aspect-ratio: 5/4)',
  reducedMotion: '(prefers-reduced-motion: reduce)'
}

const SPLASH_KEY = 'nota-splash-seen'

interface EliasContextValue {
  BRAND: { name: string; href: string }
  NAV_LINKS: { left: EliasNavItem[]; right: EliasNavItem[] }
  NAV_CTA: { label: string; href: string } | undefined
  NAV_STATUS: { label: string; detail: string }
  NAME: { first: string; last: string }
  HEADING: string
  INTRO: { roles: string[]; headline: string[]; description: string }
  IMAGES: { portrait: { src: string; alt: string; width: number; height: number } | undefined }
  BOOKS: EliasBook[]
  BOOK_CARD: { href: string; open: string; close: string; folio: string }
  LETTER: EliasLetter
  SOCIAL_LINKS: EliasSocialLink[]
  MOTION: EliasMotion
  SPLASH: EliasSplash
  REDUCED: boolean | undefined
  NAVIGATE: ((href: string) => void) | undefined
}

const EMPTY_LETTER: EliasLetter = { eyebrow: '', greeting: '', stamp: '', postmark: '', seal: '', sealing: '', messages: [], counter: '' }

const EliasContext = createContext<EliasContextValue | null>(null)

const useElias = () => {
  const value = useContext(EliasContext)
  if (!value) throw new Error('Elias parts must render inside <Elias>')
  return value
}

const useReduce = () => {
  const { REDUCED } = useElias()
  const system = useReducedMotion()
  return REDUCED ?? system
}

// Клик по внутренней ссылке отдаётся роутеру
const useLinkClick = () => {
  const { NAVIGATE } = useElias()
  return (href: string) => (event: ReactMouseEvent) => {
    if (!NAVIGATE || !href.startsWith('/') || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    NAVIGATE(href)
  }
}

/* ----------------------------- Parts ----------------------------- */

const IntroContext = createContext(true)
const useIntroStarted = () => useContext(IntroContext)
const OnScreenContext = createContext(true)
const useHeroOnScreen = () => useContext(OnScreenContext)

const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query]
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}

const reveal = (reduceMotion: boolean | null, delay: number, duration = 1): Transition =>
  reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }

const AuthorInkFilters = (props: SVGProps<SVGSVGElement>) => (
  <svg width='0' height='0' aria-hidden focusable='false' className='absolute' {...props}>
    <filter id='ea-ink-duotone' colorInterpolationFilters='sRGB'>
      <feColorMatrix type='matrix' values='0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0' />
      <feComponentTransfer>
        <feFuncR type='table' tableValues='0.082 0.25 0.722 0.965' />
        <feFuncG type='table' tableValues='0.071 0.215 0.537 0.949' />
        <feFuncB type='table' tableValues='0.059 0.195 0.227 0.925' />
      </feComponentTransfer>
    </filter>
    <filter id='ea-ink-outline'>
      <feMorphology in='SourceAlpha' operator='erode' radius='2' result='inside' />
      <feComposite in='SourceGraphic' in2='inside' operator='out' />
    </filter>
  </svg>
)

const AuthorCoverDays = (props: SVGProps<SVGSVGElement>) => {
  const days = Array.from({ length: 20 }, (_, index) => ({ x: 20 + (index % 5) * 15, y: 84 + Math.floor(index / 5) * 11, marked: index === 12 }))
  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <rect width='100' height='139' fill='#dfe3ee' />
      {days.map(day => <circle key={`${day.x}-${day.y}`} cx={day.x} cy={day.y} r={day.marked ? 5 : 3.4} fill={day.marked ? '#d8b15e' : '#b5bdd3'} />)}
    </svg>
  )
}

const AuthorCoverLamp = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#d9e2d4' />
    <circle cx='70' cy='86' r='30' fill='#e8eedf' />
    <circle cx='70' cy='86' r='14' fill='#f6efd9' />
    <rect x='12' y='112' width='56' height='10' rx='1.5' fill='#93ab95' />
    <rect x='18' y='102' width='46' height='10' rx='1.5' fill='#aec4b0' />
    <rect x='14' y='92' width='40' height='10' rx='1.5' fill='#f2e9d6' />
    <rect x='0' y='122' width='100' height='17' fill='#c1d2bd' />
  </svg>
)

const AuthorCoverPath = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#e6dcec' />
    <circle cx='84' cy='30' r='7' fill='#f6f1fb' />
    <path d='M92 139c-10-14-34-14-30-28s24-12 14-26-46-6-50-18' fill='none' stroke='#bba8d2' strokeWidth='8' strokeLinecap='round' />
    <g fill='#f6f1fb'>
      <circle cx='79' cy='128' r='1.6' /><circle cx='65' cy='116' r='1.6' /><circle cx='73' cy='100' r='1.6' /><circle cx='60' cy='88' r='1.6' /><circle cx='42' cy='82' r='1.6' />
    </g>
  </svg>
)

const AuthorCoverSunrise = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#f3dfcc' />
    <circle cx='50' cy='96' r='38' fill='#f9eadb' />
    <path d='M20 96a30 30 0 0 1 60 0Z' fill='#d8b15e' />
    <rect y='96' width='100' height='43' fill='#ecc9a9' />
    <rect x='14' y='104' width='72' height='2.4' rx='1.2' fill='#ddb08a' />
    <rect x='24' y='112' width='52' height='2.4' rx='1.2' fill='#ddb08a' />
    <rect x='34' y='120' width='32' height='2.4' rx='1.2' fill='#ddb08a' />
  </svg>
)

type InkButtonProps = { label: string; icon?: 'right' | 'up-right'; href?: string; className?: string }

const InkButton = ({ label, icon = 'right', href = '/', className }: InkButtonProps) => {
  const linkClick = useLinkClick()
  const Arrow = icon === 'up-right' ? ArrowUpRightIcon : ArrowRightIcon
  return (
    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel='noopener noreferrer' className={cn('ea-cta', icon === 'up-right' && 'ea-cta-diagonal', className)} onClick={linkClick(href)}>
      <span className='ea-cta-label'>{label}</span>
      <span aria-hidden className='ea-cta-mark'>
        <Arrow className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
        <Arrow className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
      </span>
    </a>
  )
}

type MaskedWordProps = { text: string; delay: number; from: 'below' | 'above'; reverse?: boolean }

const measureKerning = (element: HTMLElement, text: string) => {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return []
  const style = getComputedStyle(element)
  const shown = style.textTransform === 'uppercase' ? text.toUpperCase() : text
  context.font = `${style.fontWeight} 100px ${style.fontFamily}`
  const width = (value: string) => context.measureText(value).width
  return [...shown].map((letter, index) => {
    const next = shown[index + 1]
    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0
  })
}

const MaskedWord = ({ text, delay, from, reverse = false }: MaskedWordProps) => {
  const { MOTION } = useElias()
  const [kerning, setKerning] = useState<number[]>([])
  const wordRef = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const letters = [...text]
  const offset = from === 'below' ? '105%' : '-105%'

  useEffect(() => {
    let active = true
    document.fonts.ready.then(() => {
      if (active && wordRef.current) setKerning(measureKerning(wordRef.current, text))
    })
    return () => { active = false }
  }, [text])

  return (
    <span ref={wordRef} aria-hidden className='inline-block whitespace-nowrap'>
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index
        return (
          <span key={`${letter}-${index}`} className='ea-letter-mask inline-block' style={kerning[index] ? { marginRight: `${kerning[index]}em` } : undefined}>
            <m.span
              className='inline-block'
              initial={{ transform: `translateY(${offset})` }}
              animate={started ? { transform: 'translateY(0%)' } : undefined}
              transition={reveal(reduceMotion, delay + order * MOTION.letterStagger, 1.05)}
            >
              {letter}
            </m.span>
          </span>
        )
      })}
    </span>
  )
}

type CursorMode = 'dot' | 'link' | 'read'
const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 }

const modeFor = (target: EventTarget | null): CursorMode => {
  if (!(target instanceof Element)) return 'dot'
  if (target.closest('.ea-book-frame')) return 'read'
  if (target.closest('a, button')) return 'link'
  return 'dot'
}

const InkCursor = () => {
  const [mode, setMode] = useState<CursorMode>('dot')
  const rootRef = useRef<HTMLDivElement>(null)
  const modeRef = useRef<CursorMode>('dot')
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const visible = useMotionValue(0)
  const trailX = useSpring(x, TRAIL_SPRING)
  const trailY = useSpring(y, TRAIL_SPRING)
  const { MOTION } = useElias()
  const { dot, ring, disc, readLabel } = MOTION.cursor

  useEffect(() => {
    const hero = rootRef.current?.parentElement
    if (!hero) return
    const handleMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect()
      const next = modeFor(event.target)
      x.set(event.clientX - rect.left)
      y.set(event.clientY - rect.top)
      visible.set(1)
      if (next !== modeRef.current) {
        modeRef.current = next
        setMode(next)
      }
    }
    const handleLeave = () => visible.set(0)
    hero.addEventListener('pointermove', handleMove, { passive: true })
    hero.addEventListener('pointerleave', handleLeave)
    return () => {
      hero.removeEventListener('pointermove', handleMove)
      hero.removeEventListener('pointerleave', handleLeave)
    }
  }, [x, y, visible])

  return (
    <div ref={rootRef} aria-hidden className='pointer-events-none absolute inset-0 z-[60] overflow-hidden'>
      <m.div className='absolute top-0 left-0' style={{ x: trailX, y: trailY, opacity: visible }}>
        <m.div
          className='border-ea-accent absolute rounded-full border-[1.5px]'
          style={{ width: ring, height: ring, left: -ring / 2, top: -ring / 2 }}
          initial={{ transform: 'scale(0.2)', opacity: 0 }}
          animate={mode === 'link' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0.2)', opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
        />
        <m.div
          className='bg-ea-accent text-ea-page absolute grid place-items-center rounded-full text-[11px] font-medium tracking-[0.12em] uppercase'
          style={{ width: disc, height: disc, left: -disc / 2, top: -disc / 2 }}
          initial={{ transform: 'scale(0)', opacity: 0 }}
          animate={mode === 'read' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0)', opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          {readLabel}
        </m.div>
      </m.div>
      <m.div className='absolute top-0 left-0' style={{ x, y, opacity: visible }}>
        <m.div
          className='bg-ea-accent ring-ea-page absolute rounded-full ring-2'
          style={{ width: dot, height: dot, left: -dot / 2, top: -dot / 2 }}
          animate={{ transform: mode === 'dot' ? 'scale(1)' : mode === 'link' ? 'scale(0.5)' : 'scale(0)' }}
          transition={{ duration: 0.3, ease: EASE }}
        />
      </m.div>
    </div>
  )
}

const SWEEP_EASE = [0.76, 0, 0.24, 1] as const
const FLOOD = { fromRadius: 70, toRadius: 760 }

const InkSplash = ({ onOpen }: { onOpen: () => void }) => {
  const { INTRO, NAME, SPLASH } = useElias()
  const [tracing, setTracing] = useState(false)
  const [done, setDone] = useState(false)
  const openedRef = useRef(false)
  const clipId = useId()
  const wipeId = useId()
  const hole = useMotionValue(0)
  const holeEdge = useTransform(hole, value => value - 1)
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`

  const open = useCallback(() => {
    if (openedRef.current) return
    openedRef.current = true
    onOpen()
    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24
    animate(hole, radius, { duration: SPLASH.openDuration, ease: SWEEP_EASE }).then(() => setDone(true))
  }, [hole, onOpen, SPLASH.openDuration])

  useEffect(() => {
    let active = true
    const timeout = new Promise(resolve => window.setTimeout(resolve, SPLASH.fontTimeout * 1000))
    Promise.race([document.fonts.ready, timeout]).then(() => { if (active) setTracing(true) })
    return () => { active = false }
  }, [SPLASH.fontTimeout])

  useEffect(() => {
    if (!tracing) return
    const timer = window.setTimeout(open, SPLASH.openAt * 1000)
    return () => window.clearTimeout(timer)
  }, [tracing, open, SPLASH.openAt])

  useEffect(() => {
    if (done) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    window.addEventListener('keydown', open)
    return () => {
      root.style.overflow = previous
      window.removeEventListener('keydown', open)
    }
  }, [done, open])

  if (done) return null

  return (
    <m.div aria-hidden className='ea-splash bg-ea-ink fixed top-0 left-0 z-50 flex h-svh w-full flex-col' style={{ maskImage, WebkitMaskImage: maskImage }} onPointerDown={open}>
      <div className='ea-wrap flex h-19 shrink-0 items-center'>
        <m.p className='text-ea-page/70 flex gap-[0.6em] text-[11px] font-medium tracking-[0.2em] uppercase' initial={{ opacity: 0 }} animate={tracing ? { opacity: 1 } : undefined} transition={{ delay: 0.2, duration: 0.8 }}>
          {INTRO.roles.map((role, index) => (
            <Fragment key={role}>
              {index > 0 && <span className='text-ea-accent'>/</span>}
              <span>{role}</span>
            </Fragment>
          ))}
        </m.p>
      </div>
      <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
        <svg viewBox='0 23 1000 414' className='ea-splash-name font-ea-display font-black'>
          <defs>
            <clipPath id={wipeId}>
              <m.rect x={0} y={0} width={1000} height={440} style={{ originX: 0 }} initial={{ scaleX: 0 }} animate={tracing ? { scaleX: 1 } : undefined} transition={{ delay: SPLASH.drawAt, duration: SPLASH.drawDuration, ease: EASE }} />
            </clipPath>
            <clipPath id={clipId}>
              <m.circle cx={0} cy={230} r={FLOOD.fromRadius} initial={{ x: -260, scale: 1 }} animate={tracing ? { x: 500, scale: FLOOD.toRadius / FLOOD.fromRadius } : undefined} transition={{ delay: SPLASH.floodAt, duration: SPLASH.floodDuration, ease: SWEEP_EASE }} />
            </clipPath>
          </defs>
          {[`url(#${wipeId})`, `url(#${clipId})`].map((clip, layer) => (
            <g key={clip} clipPath={clip} filter={layer === 0 ? 'url(#ea-ink-outline)' : undefined} textAnchor='middle'>
              <text x={500} y={255} fontSize={250} letterSpacing='0.02em' fill='var(--color-ea-accent)'>{NAME.first.toUpperCase()}</text>
              <text x={500} y={424} fontSize={196} letterSpacing='0.02em' fill='var(--color-ea-page)'>{NAME.last.toUpperCase()}</text>
            </g>
          ))}
        </svg>
      </div>
    </m.div>
  )
}

type NavLinkProps = { label: string; href: string; active?: boolean; step: number }

const NavLink = ({ label, href, active = false, step }: NavLinkProps) => {
  const { MOTION } = useElias()
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const linkClick = useLinkClick()
  return (
    <m.li initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined} transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + step * 0.08, 0.8)}>
      <a href={href} onClick={linkClick(href)} aria-current={active ? 'page' : undefined} className={cn('ea-nav-link inline-flex min-h-10 items-center gap-2 font-medium uppercase', active ? 'text-ea-accent' : 'text-ea-ink')}>
        <span className='ea-roll'>
          <span>{label}</span>
          <span aria-hidden>{label}</span>
        </span>
      </a>
    </m.li>
  )
}

const HeroNavbar = () => {
  const { BRAND, MOTION, NAV_CTA, NAV_LINKS, NAV_STATUS } = useElias()
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const linkClick = useLinkClick()
  const { left, right } = NAV_LINKS
  return (
    <header className='ea-wrap'>
      <nav aria-label='Главное меню' className='ea-nav'>
        <a href={BRAND.href} onClick={linkClick(BRAND.href)} aria-label={`${BRAND.name} — на главную`} className='ea-nav-logo overflow-y-clip leading-none'>
          <m.img src='/logo.svg' alt='' width={456} height={236} className='block h-[1.7em] w-auto' initial={{ transform: 'translateY(105%)' }} animate={started ? { transform: 'translateY(0%)' } : undefined} transition={reveal(reduceMotion, MOTION.delays.nav, 0.9)} />
        </a>
        <m.p className='ea-nav-status' initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : undefined} transition={reveal(reduceMotion, MOTION.delays.nav + 0.5, 0.8)}>
          <span aria-hidden className='ea-nav-status-dot' />
          {NAV_STATUS.label}
          <span aria-hidden className='text-ea-accent'>·</span>
          <span className='text-ea-ink'>{NAV_STATUS.detail}</span>
        </m.p>
        <ul className='ea-nav-left'>
          {left.map((link, index) => <NavLink key={link.label} {...link} step={left.length - 1 - index} />)}
        </ul>
        <ul className='ea-nav-right'>
          {right.map((link, index) => <NavLink key={link.label} {...link} step={index} />)}
        </ul>
        <m.div className='ea-nav-cta' initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined} transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + right.length * 0.08, 0.8)}>
          {NAV_CTA && <InkButton label={NAV_CTA.label} href={NAV_CTA.href} icon='up-right' />}
        </m.div>
      </nav>
    </header>
  )
}

const WRITTEN = {
  hidden: { opacity: 0, transform: 'translateY(0.45em)', clipPath: 'inset(0% 0% 100% 0%)' },
  shown: { opacity: 1, transform: 'translateY(0em)', clipPath: 'inset(-20% -5% -35% -5%)' }
}

const AuthorIntro = () => {
  const { INTRO, MOTION } = useElias()
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const start = MOTION.delays.intro
  return (
    <div className='ea-intro'>
      <m.p className='ea-intro-roles text-ea-ink font-medium uppercase' initial={WRITTEN.hidden} animate={started ? WRITTEN.shown : undefined} transition={reveal(reduceMotion, start, 0.9)}>
        {INTRO.roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && <span aria-hidden className='text-ea-accent'>/</span>}
            <span>{role}</span>
          </Fragment>
        ))}
      </m.p>
      <p className='ea-intro-headline text-ea-ink font-medium'>
        {INTRO.headline.map((line, index) => (
          <m.span key={line} className='block' initial={WRITTEN.hidden} animate={started ? WRITTEN.shown : undefined} transition={reveal(reduceMotion, start + 0.1 + index * 0.09, 1)}>
            {line}
          </m.span>
        ))}
      </p>
      <m.hr className='ea-intro-rule bg-ea-accent origin-left border-0' initial={{ transform: 'scaleX(0)' }} animate={started ? { transform: 'scaleX(1)' } : undefined} transition={reveal(reduceMotion, start + 0.45, 0.9)} />
      <m.p className='ea-intro-description text-ea-muted font-light' initial={{ opacity: 0, transform: 'translateY(10px)' }} animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined} transition={reveal(reduceMotion, start + 0.55, 0.9)}>
        {INTRO.description}
      </m.p>
    </div>
  )
}

const SocialLinks = () => {
  const { MOTION, SOCIAL_LINKS } = useElias()
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const enter = (step: number) => reveal(reduceMotion, MOTION.delays.socials + step * 0.07, 0.8)
  return (
    <ul aria-label='Связаться' className='ea-socials text-ea-ink flex items-center gap-2.5 text-[14px] lg:gap-2 lg:text-[13px]'>
      {SOCIAL_LINKS.map((link, index) => (
        <Fragment key={link.label}>
          {index > 0 && <m.li aria-hidden className='text-ea-accent' initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : undefined} transition={enter(index * 2 - 1)}>/</m.li>}
          <m.li initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined} transition={enter(index * 2)}>
            <a href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel='noopener noreferrer' className='ea-link inline-flex min-h-10 items-center'>{link.label}</a>
          </m.li>
        </Fragment>
      ))}
    </ul>
  )
}

type Stage = 'typing' | 'pressing' | 'sealing'

const tomorrowLabel = () => {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return date.toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' })
}

const pad = (value: number) => String(value).padStart(2, '0')

const Envelope = ({ date }: { date: string }) => {
  const { LETTER } = useElias()
  const reduceMotion = useReduce()
  const timing = (delay: number, duration: number) => (reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE })
  return (
    <span aria-hidden className='ea-envelope'>
      <m.span className='ea-envelope-letter' initial={{ transform: 'translateY(-78%)' }} animate={{ transform: 'translateY(6%)' }} transition={timing(0.2, 1.05)} />
      <span className='ea-envelope-side ea-envelope-left' />
      <span className='ea-envelope-side ea-envelope-right' />
      <span className='ea-envelope-bottom' />
      <m.span className='ea-envelope-flap' initial={{ transform: 'rotateX(180deg)', opacity: 0 }} animate={{ transform: 'rotateX(0deg)', opacity: 1 }} transition={timing(1.2, 0.95)}>
        <span className='ea-envelope-flap-shape' />
      </m.span>
      <m.span className='ea-wax-seal font-ea-display' initial={{ transform: 'scale(2.2)', opacity: 0 }} animate={{ transform: 'scale(1)', opacity: 1 }} transition={timing(2.25, 0.55)}>{LETTER.seal}</m.span>
      <m.span className='ea-postmark' initial={{ transform: 'scale(1.7) rotate(-34deg)', opacity: 0 }} animate={{ transform: 'scale(1) rotate(-12deg)', opacity: 1 }} transition={timing(2.75, 0.55)}>
        <span>{LETTER.postmark}</span>
        <span className='ea-postmark-date'>{date}</span>
      </m.span>
    </span>
  )
}

const TomorrowLetter = () => {
  const { LETTER, MOTION } = useElias()
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState(0)
  const [stage, setStage] = useState<Stage>('typing')
  const waitedRef = useRef({ step: '', ms: 0 })
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const onScreen = useHeroOnScreen()
  const timing = MOTION.letter
  const message = LETTER.messages[index]
  const shown = reduceMotion ? message : message.slice(0, typed)
  const finished = shown.length === message.length
  const swap = reduceMotion ? { duration: 0 } : { duration: 0.75, ease: EASE }

  useEffect(() => {
    if (!started || reduceMotion || !onScreen) return
    let delay: number
    let step: () => void
    if (stage === 'typing' && typed < message.length) {
      const previous = message[typed - 1] ?? ''
      delay = timing.perCharacter + (/[,.]/.test(previous) ? timing.pauseAfterPunctuation : 0)
      step = () => setTyped(count => count + 1)
    } else if (stage === 'typing') {
      delay = timing.beforeSeal
      step = () => setStage('pressing')
    } else if (stage === 'pressing') {
      delay = timing.press
      step = () => setStage('sealing')
    } else {
      delay = timing.sealHold
      step = () => {
        setIndex(current => (current + 1) % LETTER.messages.length)
        setTyped(0)
        setStage('typing')
      }
    }
    const key = `${index}:${stage}:${typed}`
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0
    const begun = performance.now() - waited
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited))
    return () => {
      waitedRef.current = { step: key, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, reduceMotion, onScreen, index, stage, typed, message, timing, LETTER.messages.length])

  return (
    <m.section aria-label={LETTER.eyebrow} className='ea-pad' initial={{ clipPath: 'inset(0% 0% 0% 100%)' }} animate={started ? { clipPath: 'inset(-10% -10% 0% -10%)' } : undefined} transition={reveal(reduceMotion, MOTION.delays.pad, 1.15)}>
      <p className='sr-only'>{`${LETTER.greeting} ${LETTER.messages[0]}`}</p>
      <div aria-hidden className='ea-pad-inner'>
        <AnimatePresence mode='wait' initial={false}>
          {stage !== 'sealing' ? (
            <m.div key={`sheet-${index}`} className='ea-letter-sheet' initial={{ opacity: 0, transform: 'translateY(28px) rotate(-1.4deg)' }} animate={{ opacity: 1, transform: 'translateY(0px) rotate(-1.4deg)' }} exit={{ opacity: 0, transform: 'translateY(40px) scale(0.94) rotate(-1.4deg)' }} transition={swap}>
              <p className='ea-letter-eyebrow'>{LETTER.eyebrow}</p>
              <span className={cn('ea-letter-stamp', finished && 'is-ready', stage === 'pressing' && 'is-pressed')}>{LETTER.stamp}</span>
              <p className='ea-letter-greeting'>{LETTER.greeting}</p>
              <p className='ea-letter-field ea-letter-read'>
                {shown}
                {stage === 'typing' && !reduceMotion && <span className='ea-letter-caret' />}
              </p>
              <p className='ea-letter-meta'>{LETTER.counter} {pad(index + 1)} / {pad(LETTER.messages.length)}</p>
            </m.div>
          ) : (
            <m.div key={`envelope-${index}`} className='ea-letter-envelope-view' initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: '70%', rotate: 8 }} transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.6, 0, 0.35, 1] }}>
              <p className='ea-letter-eyebrow'>{LETTER.sealing} · {tomorrowLabel()}</p>
              <Envelope date={tomorrowLabel()} />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.section>
  )
}

const COVER_ART = { sunrise: AuthorCoverSunrise, lamp: AuthorCoverLamp, path: AuthorCoverPath, days: AuthorCoverDays }
const TURN_SPRING = { stiffness: 160, damping: 20, mass: 0.7 }
const OPEN_SPRING = { stiffness: 90, damping: 17, mass: 0.9 }
const REST = { rotateY: -24, rotateX: 6 }

const FeaturedBook = () => {
  const { BOOK_CARD, BOOKS, MOTION, NAME } = useElias()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [cycled, setCycled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const swapRef = useRef<number | null>(null)
  const shownRef = useRef<{ index: number; ms: number } | null>(null)
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const onScreen = useHeroOnScreen()
  const linkClick = useLinkClick()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const peek = useMotionValue(0)
  const openness = useMotionValue(0)
  const springX = useSpring(pointerX, TURN_SPRING)
  const springY = useSpring(pointerY, TURN_SPRING)
  const springPeek = useSpring(peek, TURN_SPRING)
  const springOpen = useSpring(openness, OPEN_SPRING)

  const rotateY = useTransform([springX, springOpen], ([x, o]: number[]) => (REST.rotateY + x * MOTION.bookTilt) * (1 - o) + x * 3 * o)
  const rotateX = useTransform([springY, springOpen], ([y, o]: number[]) => (REST.rotateX - y * MOTION.bookTilt * 0.5) * (1 - o) - y * 2 * o)
  const shiftX = useTransform(springOpen, value => `${value * 50}%`)
  const scale = useTransform(springOpen, value => 1 + value * 0.2)
  const shadowScale = useTransform(springOpen, value => 1 + value * 1.1)
  const coverRotate = useTransform([springPeek, springOpen], ([p, o]: number[]) => -Math.max(p * MOTION.bookOpen, o * 178))

  const turnActive = finePointer && !reduceMotion
  const { delays } = MOTION
  const book = BOOKS[index]
  const CoverArt = COVER_ART[book.art]
  const bookHref = book.href ?? BOOK_CARD.href

  const coverStyle = { rotateY, rotateX, x: shiftX, scale, '--ea-cover': book.colors.cover, '--ea-cover-type': book.colors.type, '--ea-spine': book.colors.spine } as MotionStyle

  const closeBook = useCallback(() => {
    setOpen(false)
    openness.set(0)
  }, [openness])

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') closeBook() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, closeBook])

  useEffect(() => () => { if (swapRef.current) window.clearTimeout(swapRef.current) }, [])

  const handleClick = () => {
    peek.set(0)
    if (!open) {
      setOpen(true)
      if (reduceMotion) springOpen.jump(1)
      openness.set(1)
      return
    }
    closeBook()
    if (reduceMotion) springOpen.jump(0)
    swapRef.current = window.setTimeout(() => {
      setCycled(true)
      setIndex(current => (current + 1) % BOOKS.length)
    }, reduceMotion ? 0 : 650)
  }

  useEffect(() => {
    if (!started || hovered || open || reduceMotion || !onScreen) return
    const shown = shownRef.current?.index === index ? shownRef.current.ms : 0
    const begun = performance.now() - shown
    const timer = window.setTimeout(() => {
      setCycled(true)
      setIndex(current => (current + 1) % BOOKS.length)
    }, Math.max(0, MOTION.bookCycle * 1000 - shown))
    return () => {
      shownRef.current = { index, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, hovered, open, reduceMotion, onScreen, index, BOOKS.length, MOTION.bookCycle])

  useEffect(() => { shownRef.current = null }, [hovered, open])

  const handlePointerEnter = () => {
    setHovered(true)
    if (turnActive && !open) peek.set(1)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!turnActive) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
  }

  const handlePointerLeave = () => {
    setHovered(false)
    pointerX.set(0)
    pointerY.set(0)
    peek.set(0)
  }

  return (
    <figure className='ea-book'>
      <m.button
        type='button'
        aria-expanded={open}
        aria-label={`${open ? BOOK_CARD.close : BOOK_CARD.open} ${book.title}`}
        className='ea-book-frame block w-full overflow-hidden'
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={started ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={reveal(reduceMotion, delays.book, 1.05)}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
      >
        <span aria-hidden className='ea-book-stage'>
          <m.span className='ea-book-shadow' style={{ scaleX: shadowScale }} />
          <AnimatePresence initial={false}>
            <m.span key={index} className='ea-book-slot' initial={{ transform: 'translateX(100%)' }} animate={{ transform: 'translateX(0%)' }} exit={{ transform: 'translateX(-100%)' }} transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.65, 0, 0.35, 1] }}>
              <m.span className='ea-book-3d' style={coverStyle} initial={cycled ? false : { y: '18%', opacity: 0 }} animate={started ? { y: '0%', opacity: 1 } : undefined} transition={reveal(reduceMotion, delays.book + 0.35, 1.1)}>
                <span className='ea-book-back' />
                <span className='ea-book-edge' />
                <span className='ea-book-spine'><span>{book.title}</span></span>
                <span className='ea-book-page'>
                  <span className='ea-book-page-text'>{book.text}</span>
                  <span className='ea-book-folio'>{BOOK_CARD.folio}</span>
                </span>
                <span className='ea-book-hinge'>
                  <m.span className='ea-book-cover' style={{ rotateY: coverRotate }}>
                    <span className='ea-book-cover-front'>
                      <CoverArt className='ea-book-art' />
                      <span className='ea-book-title font-ea-display'>
                        {book.coverLines.map(line => <span key={line} className='block'>{line}</span>)}
                      </span>
                      <span className='ea-book-byline'><span>{`${NAME.first} ${NAME.last}`.trim()}</span></span>
                    </span>
                    <span className='ea-book-cover-inside'>
                      <span className='ea-book-page-chapter'>{book.chapter}</span>
                      <span className='ea-book-inside-title font-ea-display'>{book.chapterTitle}</span>
                    </span>
                  </m.span>
                </span>
              </m.span>
            </m.span>
          </AnimatePresence>
        </span>
      </m.button>
      <p className='sr-only' aria-live='polite'>{open ? `${book.title}. ${book.chapter}: ${book.chapterTitle}. ${book.text}` : ''}</p>
      <figcaption className='ea-book-caption flex items-center gap-3'>
        <m.span className='ea-book-label text-ea-ink mr-auto text-[15px] font-medium whitespace-nowrap' initial={{ opacity: 0, transform: 'translateX(-12px)' }} animate={started ? { opacity: 1, transform: 'translateX(0px)' } : undefined} transition={reveal(reduceMotion, delays.book + 0.45, 0.8)}>
          <m.span key={index} className='block' initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}>{book.label}</m.span>
        </m.span>
        <m.span className='ea-book-topics text-ea-muted text-[13px] whitespace-nowrap' initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : undefined} transition={reveal(reduceMotion, delays.book + 0.6, 0.8)}>
          <m.span key={index} className='block' initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}>
            {book.topics.map((topic, position) => (
              <Fragment key={topic}>
                {position > 0 && <span aria-hidden className='text-ea-accent'>{' / '}</span>}
                {topic}
              </Fragment>
            ))}
          </m.span>
        </m.span>
        <m.a href={bookHref} onClick={linkClick(bookHref)} aria-label={`Подробнее: ${book.title}`} className='ea-book-arrow relative shrink-0 rounded-full after:absolute after:-inset-2' initial={{ transform: 'scale(0) rotate(-90deg)' }} animate={started ? { transform: 'scale(1) rotate(0deg)' } : undefined} transition={reveal(reduceMotion, delays.book + 0.7, 0.7)}>
          <span className='ea-cta-mark ea-cta-diagonal'>
            <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
            <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
          </span>
        </m.a>
      </figcaption>
    </figure>
  )
}

const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 }
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 }

const HeroSection = () => {
  const { BOOKS, IMAGES, LETTER: letter, MOTION, NAME, HEADING, REDUCED } = useElias()
  const [opened, setOpened] = useState(false)
  const [spotReady, setSpotReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  // Сплэш показывается один раз за визит, а не при каждом возврате на главную
  const [splashSeen] = useState(() => {
    try { return sessionStorage.getItem(SPLASH_KEY) === '1' } catch { return false }
  })
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const spotOpenRef = useRef(false)
  const reduceMotion = useReduce()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const composition = useMediaQuery(MEDIA.composition)
  const mediaReduced = useMediaQuery(MEDIA.reducedMotion)
  const prefersReduced = REDUCED ?? mediaReduced
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const depthX = useSpring(pointerX, DEPTH_SPRING)
  const depthY = useSpring(pointerY, DEPTH_SPRING)
  const firstX = useTransform(depthX, value => value * -MOTION.depth.first)
  const firstY = useTransform(depthY, value => value * -MOTION.depth.first * 0.4)
  const lastX = useTransform(depthX, value => value * -MOTION.depth.last)
  const lastY = useTransform(depthY, value => value * -MOTION.depth.last * 0.3)
  const portraitX = useTransform(depthX, value => value * MOTION.depth.portrait)
  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)
  const spotRadius = useMotionValue(0)
  const spotCentreX = useSpring(spotX, SPOT_SPRING)
  const spotCentreY = useSpring(spotY, SPOT_SPRING)
  const spotXVar = useMotionTemplate`${spotCentreX}px`
  const spotYVar = useMotionTemplate`${spotCentreY}px`
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`
  const { delays, spotlight } = MOTION
  const depthActive = finePointer && !reduceMotion
  const spotActive = depthActive && composition && spotReady
  const showSplash = !prefersReduced && !splashSeen
  const started = opened || !showSplash
  const cursorActive = finePointer && !prefersReduced
  const spotStyle = { '--ea-spot-x': spotXVar, '--ea-spot-y': spotYVar, '--ea-spot-r': spotRadiusVar } as MotionStyle

  useEffect(() => {
    if (!started) return
    const timer = window.setTimeout(() => setSpotReady(true), spotlight.readyAfter * 1000)
    return () => window.clearTimeout(timer)
  }, [started, spotlight.readyAfter])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    let visible = true
    const update = () => setOnScreen(visible && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(section)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  const handleSplashOpen = useCallback(() => {
    setOpened(true)
    try { sessionStorage.setItem(SPLASH_KEY, '1') } catch { /* приватный режим: сплэш просто покажется снова */ }
  }, [])

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive) return
    pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1)
    if (!spotActive || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    if (!spotOpenRef.current) {
      spotOpenRef.current = true
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x)
        spotCentreY.jump(y)
      }
      animate(spotRadius, spotlight.radius, { duration: 0.6, ease: EASE })
    }
    spotX.set(x)
    spotY.set(y)
  }

  const handlePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
    spotOpenRef.current = false
    animate(spotRadius, 0, { duration: 0.45, ease: EASE })
  }

  return (
    <section ref={sectionRef} id='top' aria-label={`${NAME.first} ${NAME.last}`} className={cn('ea-hero bg-ea-page text-ea-ink font-ea-sans relative', cursorActive && 'ea-has-cursor')} onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
      <AuthorInkFilters />
      {cursorActive && <InkCursor />}
      {showSplash && <InkSplash onOpen={handleSplashOpen} />}
      <IntroContext.Provider value={started}>
        <HeroNavbar />
        <div className='ea-wrap ea-stage'>
          <m.div ref={canvasRef} className='ea-canvas' style={spotStyle}>
            <div className='ea-figure'>
              <div className='ea-layer ea-layer-name ea-layer-base'>
                <h1 className='ea-name font-ea-display font-black uppercase'>
                  <span className='sr-only'>{HEADING}</span>
                  <m.span className='ea-name-first text-ea-accent' style={{ x: firstX, y: firstY }}>
                    <MaskedWord text={NAME.first} delay={delays.first} from='below' />
                  </m.span>
                  <m.span className='ea-name-last text-ea-ink' style={{ x: lastX, y: lastY }}>
                    <MaskedWord text={NAME.last} delay={delays.last} from='above' reverse />
                  </m.span>
                </h1>
              </div>
              {spotActive && (
                <div aria-hidden className='ea-layer ea-layer-name ea-layer-ink'>
                  <div className='ea-name font-ea-display font-black uppercase'>
                    <m.span className='ea-name-first ea-ink-first' style={{ x: firstX, y: firstY }}>{NAME.first}</m.span>
                    <m.span className='ea-name-last ea-ink-last' style={{ x: lastX, y: lastY }}>{NAME.last}</m.span>
                  </div>
                </div>
              )}
              <div className='ea-layer ea-layer-portrait ea-layer-base'>
                {IMAGES.portrait && (
                  <m.img
                    src={IMAGES.portrait.src}
                    alt={IMAGES.portrait.alt}
                    width={IMAGES.portrait.width}
                    height={IMAGES.portrait.height}
                    fetchPriority='high'
                    decoding='async'
                    className='ea-portrait origin-bottom'
                    style={{ x: portraitX }}
                    initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 }}
                    animate={started ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 } : undefined}
                    transition={reveal(reduceMotion, delays.portrait, 1.3)}
                  />
                )}
              </div>
              {spotActive && IMAGES.portrait && (
                <div aria-hidden className='ea-layer ea-layer-portrait ea-layer-ink'>
                  <m.img src={IMAGES.portrait.src} alt='' width={IMAGES.portrait.width} height={IMAGES.portrait.height} decoding='async' className='ea-portrait ea-ink-portrait' style={{ x: portraitX }} />
                </div>
              )}
            </div>
            <AuthorIntro />
            <OnScreenContext.Provider value={onScreen}>
              {letter.messages.length > 0 && <TomorrowLetter />}
              {BOOKS.length > 0 && <FeaturedBook />}
            </OnScreenContext.Provider>
            <SocialLinks />
          </m.div>
        </div>
      </IntroContext.Provider>
    </section>
  )
}

/* ----------------------------- Root ----------------------------- */

const FILL = { width: '100%' } as const

const Elias = ({
  brand = { name: '', href: '/' },
  navLinks = { left: [], right: [] },
  navCta,
  navStatus = { label: '', detail: '' },
  name = { first: '', last: '' },
  heading,
  intro = { roles: [], headline: [], description: '' },
  portrait,
  books = [],
  bookCard = { href: '/', open: 'Открыть', close: 'Закрыть и показать следующий', folio: '1' },
  letter,
  socialLinks = [],
  motion,
  splash,
  reducedMotion,
  onNavigate,
  className
}: EliasProps) => {
  const value: EliasContextValue = {
    BRAND: brand,
    NAV_LINKS: navLinks,
    NAV_CTA: navCta,
    NAV_STATUS: navStatus,
    NAME: name,
    HEADING: heading ?? `${name.first} ${name.last}`,
    INTRO: intro,
    IMAGES: { portrait },
    BOOKS: books,
    BOOK_CARD: bookCard,
    LETTER: letter ?? EMPTY_LETTER,
    SOCIAL_LINKS: socialLinks,
    MOTION: {
      ...DEFAULT_MOTION,
      ...motion,
      delays: { ...DEFAULT_MOTION.delays, ...motion?.delays },
      depth: { ...DEFAULT_MOTION.depth, ...motion?.depth },
      letter: { ...DEFAULT_MOTION.letter, ...motion?.letter },
      spotlight: { ...DEFAULT_MOTION.spotlight, ...motion?.spotlight },
      cursor: { ...DEFAULT_MOTION.cursor, ...motion?.cursor }
    },
    SPLASH: { ...DEFAULT_SPLASH, ...splash },
    REDUCED: reducedMotion,
    NAVIGATE: onNavigate
  }

  return (
    <EliasContext.Provider value={value}>
      <LazyMotion features={domAnimation}>
        <style>{BLOCK_CSS}</style>
        <div data-slot='elias' className={cn('bg-ea-page', className)} style={FILL}>
          <HeroSection />
        </div>
      </LazyMotion>
    </EliasContext.Provider>
  )
}

export { Elias }
export default Elias
