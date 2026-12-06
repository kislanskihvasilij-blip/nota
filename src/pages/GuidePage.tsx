import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Eyebrow, Reveal } from '@/components/site/Reveal'
import { guides } from '@/lib/content'
import { useMeta } from '@/lib/useMeta'
import NotFound from './NotFound'

export default function GuidePage() {
  const { slug } = useParams()
  const index = guides.findIndex(g => g.slug === slug)
  const g = guides[index]
  useMeta(g ? `${g.title} — Nota Parfume` : 'Совет не найден', g?.lead)
  if (!g) return <NotFound />
  const next = guides[(index + 1) % guides.length]

  return (
    <article className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
      <Link to="/sovety" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Все советы</Link>
      <Reveal className="mt-10">
        <Eyebrow>Совет {index + 1} из {guides.length}</Eyebrow>
        <h1 className="mt-4 text-5xl font-semibold leading-[0.98] tracking-[-0.035em] text-balance md:text-6xl">{g.title}</h1>
        <p className="mt-6 text-xl leading-relaxed text-muted-foreground">{g.lead}</p>
      </Reveal>
      <div className="mt-12 space-y-10">
        {g.sections.map(s => (
          <Reveal key={s.heading}><section><h2 className="text-2xl font-semibold tracking-tight">{s.heading}</h2><p className="mt-3 text-lg leading-relaxed text-foreground/80 text-pretty">{s.text}</p></section></Reveal>
        ))}
      </div>
      <Reveal className="mt-14 rounded-[28px] bg-foreground p-8 text-background">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-light">Что стоит делать</p>
        <ul className="mt-5 space-y-3">
          {g.tips.map(t => <li key={t} className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-gold-light" aria-hidden />{t}</li>)}
        </ul>
      </Reveal>
      <Link to={`/sovety/${next.slug}`} className="group mt-10 flex items-center justify-between rounded-[28px] border border-foreground/10 p-6 hover:border-gold">
        <span><span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Дальше</span><span className="mt-1 block text-xl font-semibold">{next.title}</span></span>
        <ArrowRight className="size-6 transition-transform group-hover:translate-x-1" />
      </Link>
    </article>
  )
}
