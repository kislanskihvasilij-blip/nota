import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { FragranceCard } from '@/components/site/FragranceCard'
import { Eyebrow, Reveal } from '@/components/site/Reveal'
import { findNote, fragrancesWithNote, noteByName } from '@/lib/content'
import { useMeta } from '@/lib/useMeta'
import NotFound from './NotFound'

export default function NotePage() {
  const note = findNote(useParams().slug)
  useMeta(note ? `Нота ${note.name.toLowerCase()} в парфюмерии — Nota Parfume` : 'Нота не найдена', note?.smell)
  if (!note) return <NotFound />
  const inFragrances = fragrancesWithNote(note.name)

  return (
    <article className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-10">
      <Link to="/noty" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Все ноты</Link>
      <Reveal className="mt-10 grid gap-10 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Eyebrow>{note.family} · {note.tier} нота</Eyebrow>
          <h1 className="mt-4 font-serif text-7xl italic leading-none md:text-9xl">{note.name}</h1>
          <p className="mt-8 text-2xl leading-snug tracking-tight text-balance">{note.smell}</p>
          <p className="mt-6 text-lg leading-relaxed text-foreground/75">{note.character}</p>
        </div>
        <aside className="space-y-4 self-start">
          <div className="rounded-[24px] bg-muted p-6"><p className="text-sm font-semibold">Откуда берётся</p><p className="mt-2 leading-relaxed text-foreground/75">{note.origin}</p></div>
          <div className="rounded-[24px] bg-foreground p-6 text-background">
            <p className="text-sm font-semibold">Дружит с нотами</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {note.pairsWith.map(name => {
                const other = noteByName(name)
                return <li key={name}>{other ? <Link to={`/noty/${other.slug}`} className="inline-block rounded-full bg-background/10 px-3 py-1.5 text-sm hover:bg-gold hover:text-foreground">{name}</Link> : <span className="inline-block rounded-full bg-background/10 px-3 py-1.5 text-sm">{name}</span>}</li>
              })}
            </ul>
          </div>
        </aside>
      </Reveal>
      {inFragrances.length > 0 && (
        <section className="mt-20">
          <h2 className="text-3xl font-semibold tracking-tight">Звучит в ароматах</h2>
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{inFragrances.map(f => <FragranceCard key={f.slug} f={f} />)}</div>
        </section>
      )}
    </article>
  )
}
