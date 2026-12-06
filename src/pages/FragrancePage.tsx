import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ShoppingBag } from 'lucide-react'
import { FragranceCover } from '@/components/site/FragranceCover'
import { FragranceCard } from '@/components/site/FragranceCard'
import { Eyebrow, Reveal } from '@/components/site/Reveal'
import { combos, findFragrance, fragrances, noteByName } from '@/lib/content'
import { useCart } from '@/lib/order'
import { useMeta } from '@/lib/useMeta'
import { cn } from '@/lib/utils'
import NotFound from './NotFound'

function NoteList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-[24px] bg-muted p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {items.map(name => {
          const note = noteByName(name)
          return (
            <li key={name}>
              {note
                ? <Link to={`/noty/${note.slug}`} className="inline-block rounded-full bg-background px-3 py-1.5 text-sm font-medium underline decoration-gold/50 underline-offset-4 hover:decoration-gold">{name}</Link>
                : <span className="inline-block rounded-full bg-background px-3 py-1.5 text-sm font-medium">{name}</span>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function FragrancePage() {
  const { slug } = useParams()
  const f = findFragrance(slug)
  const { add } = useCart()
  const [ml, setMl] = useState<number | null>(null)
  const [added, setAdded] = useState(false)
  useMeta(f ? `${f.name} ${f.brand} — заказать у Ирины Вензы | Nota Parfume` : 'Аромат не найден', f?.description)
  if (!f) return <NotFound />

  const volume = ml ?? f.volumes[0]
  const pairs = combos.filter(c => c.a === f.slug || c.b === f.slug)
  const similar = fragrances.filter(x => x.gender === f.gender && x.slug !== f.slug).slice(0, 3)

  return (
    <article className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-10">
      <Link to="/aromaty" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Все ароматы</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal><div className="relative aspect-[4/3] overflow-hidden rounded-[36px] lg:aspect-[5/6]"><FragranceCover f={f} size="hero" /></div></Reveal>
        <Reveal delay={0.1}>
          <Eyebrow>{f.family} · {f.gender === 'women' ? 'для неё' : 'для него'}</Eyebrow>
          <h1 className="mt-4 text-5xl font-semibold leading-[0.95] tracking-[-0.035em] md:text-6xl">{f.name}</h1>
          <p className="mt-2 text-xl text-muted-foreground">{f.brand}</p>
          <p className="mt-6 font-serif text-2xl italic text-gold">{f.tagline}</p>
          <p className="mt-4 text-lg leading-relaxed text-foreground/80 text-pretty">{f.description}</p>

          <fieldset className="mt-8">
            <legend className="text-sm font-semibold">Объём</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {f.volumes.map(v => (
                <button key={v} type="button" aria-pressed={volume === v} onClick={() => { setMl(v); setAdded(false) }} className={cn('min-w-20 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors', volume === v ? 'border-foreground bg-foreground text-background' : 'border-foreground/15 hover:border-foreground')}>
                  {v} мл{v === f.volumes[f.volumes.length - 1] && v > 30 ? ' · флакон' : ''}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => { add(f.slug, volume); setAdded(true) }} className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-transform hover:scale-[1.03]">
              {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}{added ? 'Добавлено в заказ' : 'Добавить в заказ'}
            </button>
            {added && <Link to="/zakaz" className="text-sm font-semibold underline decoration-gold underline-offset-4">Перейти к заказу</Link>}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Стоимость и наличие Ирина подтвердит лично в мессенджере.</p>
        </Reveal>
      </div>

      <section className="mt-16 grid gap-4 md:grid-cols-3" aria-label="Пирамида нот">
        <NoteList title="Верхние ноты" items={f.top} />
        <NoteList title="Сердце" items={f.heart} />
        <NoteList title="База" items={f.base} />
      </section>

      <section className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-[24px] border border-foreground/10 p-6"><p className="text-sm font-semibold">Когда носить</p><p className="mt-2 leading-relaxed text-foreground/75">{f.whenToWear}</p></div>
        <div className="rounded-[24px] border border-foreground/10 p-6"><p className="text-sm font-semibold">С чем сочетать</p><p className="mt-2 leading-relaxed text-foreground/75">{f.pairsWith}</p></div>
      </section>

      {pairs.length > 0 && (
        <section className="mt-16">
          <h2 className="text-3xl font-semibold tracking-tight">Сочетания с {f.name}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {pairs.map(c => {
              const other = findFragrance(c.a === f.slug ? c.b : c.a)
              return (
                <div key={c.title} className="rounded-[24px] bg-foreground p-6 text-background">
                  <p className="text-xl font-semibold">{c.title}</p>
                  <p className="mt-1 text-sm text-gold-light">+ {other?.brand} {other?.name}</p>
                  <p className="mt-3 text-sm leading-relaxed text-background/75">{c.effect}</p>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section className="mt-20">
        <h2 className="text-3xl font-semibold tracking-tight">Похожие по духу</h2>
        <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{similar.map(x => <FragranceCard key={x.slug} f={x} />)}</div>
      </section>
    </article>
  )
}
