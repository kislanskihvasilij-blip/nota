import { Link } from 'react-router-dom'
import { PageHead, Reveal } from '@/components/site/Reveal'
import { guides } from '@/lib/content'
import { useMeta } from '@/lib/useMeta'

export default function Guides() {
  useMeta('Советы: как носить, выбирать и хранить духи — Nota Parfume', 'Как наносить аромат, как выбрать свой, как сочетать и хранить духи, что носить по сезону. Короткие гиды от Nota Parfume.')
  return (
    <>
      <PageHead eyebrow="Советы" title={<>Что стоит делать, <span className="font-serif italic font-medium text-gold">чтобы аромат звучал</span></>} lead="Одни и те же духи пахнут по-разному у тех, кто знает пару простых правил. Вот они." />
      <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-10">
        {guides.map((g, i) => (
          <Reveal key={g.slug} delay={(i % 3) * 0.06} className={i === 0 ? 'md:col-span-2' : ''}>
            <Link to={`/sovety/${g.slug}`} className="group flex h-full min-h-72 flex-col rounded-[28px] bg-muted p-8 transition-colors hover:bg-foreground hover:text-background">
              <span className="font-serif text-5xl italic text-gold">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-auto pt-10 text-3xl font-semibold leading-tight tracking-tight text-balance">{g.title}</span>
              <span className="mt-3 text-sm leading-relaxed opacity-70">{g.lead}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </>
  )
}
