import { Link } from 'react-router-dom'
import { PageHead, Reveal } from '@/components/site/Reveal'
import { combos, findFragrance } from '@/lib/content'
import { useMeta } from '@/lib/useMeta'

export default function Combos() {
  useMeta('Сочетания ароматов и лееринг — Nota Parfume', 'Как сочетать духи: шесть проверенных пар для неё, для него и для двоих. Куда наносить, сколько распылений и что получится.')
  return (
    <>
      <PageHead eyebrow="Лееринг" title={<>Сочетания, <span className="font-serif italic font-medium text-gold">которых нет во флаконе</span></>} lead="Два аромата на коже складываются в третий — ваш личный. Вот пары, которые работают, и точная инструкция, как их носить." />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-10">
        {combos.map((c, i) => {
          const pair = [findFragrance(c.a), findFragrance(c.b)]
          return (
            <Reveal key={c.title} delay={(i % 2) * 0.08}>
              <article className="flex h-full flex-col overflow-hidden rounded-[32px] bg-muted">
                <div className="flex h-40">
                  {pair.map(f => f && (
                    <Link key={f.slug} to={`/aromaty/${f.slug}`} className="flex flex-1 items-end p-5 text-white" style={{ background: `linear-gradient(160deg, color-mix(in oklab, ${f.accent} 60%, #fff), ${f.accent})` }}>
                      <span className="drop-shadow-[0_2px_6px_rgba(0,0,0,.3)]"><span className="block text-[10px] font-semibold uppercase tracking-[0.2em]">{f.brand}</span><span className="font-serif text-2xl italic leading-none">{f.name}</span></span>
                    </Link>
                  ))}
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <h2 className="text-3xl font-semibold tracking-tight">{c.title}</h2>
                  <p className="mt-3 leading-relaxed text-foreground/80">{c.effect}</p>
                  <div className="mt-auto pt-6"><p className="rounded-2xl bg-background p-4 text-sm leading-relaxed"><span className="font-semibold text-gold">Как наносить. </span>{c.howTo}</p></div>
                </div>
              </article>
            </Reveal>
          )
        })}
      </div>
    </>
  )
}
