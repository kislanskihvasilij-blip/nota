import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { PageHead, Reveal } from '@/components/site/Reveal'
import { notes } from '@/lib/content'
import { useMeta } from '@/lib/useMeta'

const TIERS = [
  { id: 'верхняя', title: 'Верхние ноты', text: 'Первые 15–30 минут. Они знакомят — и быстро уходят.' },
  { id: 'сердечная', title: 'Ноты сердца', text: 'Характер аромата. Звучат несколько часов.' },
  { id: 'базовая', title: 'Базовые ноты', text: 'Шлейф и стойкость. То, что остаётся на шарфе до утра.' },
] as const

export default function Notes() {
  useMeta('Ноты в парфюмерии: из чего состоят духи — Nota Parfume', 'Бергамот, роза, ирис, ваниль, ветивер, кожа и другие составляющие духов: как пахнут, какой характер дают аромату и с чем сочетаются.')
  return (
    <>
      <PageHead eyebrow="Составляющие" title={<>Из чего <span className="font-serif italic font-medium text-gold">сделан</span> ваш аромат</>} lead="Любые духи — это пирамида: верх, сердце и база. Узнайте ноты по отдельности, и выбирать станет в разы проще." />
      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-10">
        {TIERS.map(t => (
          <section key={t.id} aria-labelledby={t.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-foreground/10 pb-4">
              <h2 id={t.id} className="text-3xl font-semibold tracking-tight">{t.title}</h2>
              <p className="text-muted-foreground">{t.text}</p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {notes.filter(n => n.tier === t.id).map((n, i) => (
                <Reveal key={n.slug} delay={(i % 4) * 0.05}>
                  <Link to={`/noty/${n.slug}`} className="group flex h-full flex-col rounded-[24px] bg-muted p-6 transition-colors hover:bg-foreground hover:text-background">
                    <span className="flex items-start justify-between"><span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{n.family}</span><ArrowUpRight className="size-5 opacity-40 transition group-hover:opacity-100" /></span>
                    <span className="mt-10 font-serif text-4xl italic">{n.name}</span>
                    <span className="mt-3 line-clamp-3 text-sm leading-relaxed opacity-70">{n.smell}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
