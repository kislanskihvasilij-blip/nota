import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'
import Elias, { type EliasBook } from '@/components/ui/elias-author-hero'
import { FragranceCard } from '@/components/site/FragranceCard'
import { ContactButtons } from '@/components/site/ContactButtons'
import { Eyebrow, Reveal } from '@/components/site/Reveal'
import { CONTACTS, combos, findFragrance, fragrances, guides, notes, site } from '@/lib/content'
import { useMeta } from '@/lib/useMeta'
import { cn } from '@/lib/utils'
import type { Gender } from '@/content/types'

const ARTS: EliasBook['art'][] = ['sunrise', 'path', 'lamp', 'days']

// Первые слова названия раскладываются по строкам обложки «книги ароматов»
const coverLines = (name: string) => name.split(' ').slice(0, 4)

const BOOKS: EliasBook[] = fragrances.slice(0, 8).map((f, i) => ({
  label: f.gender === 'women' ? 'Для неё' : 'Для него',
  title: `${f.brand} ${f.name}`,
  coverLines: coverLines(f.name),
  topics: f.mood.slice(0, 2),
  art: ARTS[i % ARTS.length],
  colors: { cover: f.accent, type: '#15120f', spine: f.accent },
  chapter: 'Верхние ноты',
  chapterTitle: f.top.slice(0, 2).join(' и '),
  text: f.tagline,
  href: `/aromaty/${f.slug}`,
}))

export default function Home() {
  const navigate = useNavigate()
  const [gender, setGender] = useState<Gender>('women')
  useMeta(site.seo.title, site.seo.description)

  return (
    <>
      <Elias
        onNavigate={navigate}
        brand={{ name: 'Nota Parfume', href: '/' }}
        navLinks={{ left: [{ label: 'Ароматы', href: '/aromaty' }, { label: 'Сочетания', href: '/sochetaniya' }], right: [{ label: 'Ноты', href: '/noty' }, { label: 'Советы', href: '/sovety' }] }}
        navCta={{ label: 'Написать', href: CONTACTS.telegramUrl }}
        navStatus={{ label: 'Принимаю заказы', detail: 'Telegram · MAX' }}
        name={{ first: 'Ирина', last: 'Венза' }}
        heading="Ирина Венза — заказ оригинального парфюма и подбор аромата"
        intro={site.hero}
        portrait={{ src: '/img/irina-sunset.webp', alt: 'Ирина Венза в чёрном платье в лучах заката', width: 1066, height: 1475 }}
        books={BOOKS}
        bookCard={{ href: '/aromaty', open: 'Открыть', close: 'Закрыть и показать следующий', folio: 'Nota' }}
        letter={{ ...site.letter, stamp: 'Подобрать', postmark: 'Nota', seal: 'N', sealing: 'Письмо отправлено Ирине', counter: 'Запрос' }}
        socialLinks={[{ label: 'Telegram', href: CONTACTS.telegramUrl }, { label: 'MAX', href: CONTACTS.maxUrl }, { label: CONTACTS.phoneLabel, href: `tel:${CONTACTS.phone}` }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-10" aria-labelledby="top5">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Топ-5 бестселлеров</Eyebrow>
            <h2 id="top5" className="mt-4 max-w-2xl text-4xl font-semibold leading-[1] tracking-[-0.03em] text-balance md:text-6xl">
              Ароматы, к которым <span className="font-serif italic font-medium text-gold">возвращаются</span>
            </h2>
          </div>
          <div role="tablist" aria-label="Для кого" className="flex rounded-full bg-muted p-1">
            {(['women', 'men'] as const).map(g => (
              <button key={g} role="tab" aria-selected={gender === g} type="button" onClick={() => setGender(g)} className={cn('rounded-full px-5 py-2.5 text-sm font-semibold transition-colors', gender === g ? 'bg-foreground text-background' : 'text-foreground/60 hover:text-foreground')}>
                {g === 'women' ? 'Женские' : 'Мужские'}
              </button>
            ))}
          </div>
        </Reveal>
        <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {fragrances.filter(f => f.gender === gender).map((f, i) => (
            <Reveal key={f.slug} delay={i * 0.06}><FragranceCard f={f} badge={`№ ${i + 1}`} /></Reveal>
          ))}
          <Reveal delay={0.3}>
            <a href={CONTACTS.telegramUrl} target="_blank" rel="noopener noreferrer" className="group flex aspect-[4/3] flex-col justify-between rounded-[28px] bg-foreground p-8 text-background">
              <Plus className="size-8 text-gold-light transition-transform group-hover:rotate-90" aria-hidden />
              <div>
                <p className="text-3xl font-semibold leading-tight tracking-tight">Не нашли свой?</p>
                <p className="mt-2 text-background/70">Напишите Ирине — она расскажет о любом оригинальном аромате или подберёт новый.</p>
              </div>
            </a>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-10" aria-labelledby="combos">
        <div className="overflow-hidden rounded-[36px] bg-foreground p-8 text-background md:p-14">
          <Reveal>
            <Eyebrow>Лееринг</Eyebrow>
            <h2 id="combos" className="mt-4 max-w-3xl text-4xl font-semibold leading-[1] tracking-[-0.03em] md:text-6xl">Два аромата — <span className="font-serif italic font-medium text-gold-light">одна история</span></h2>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {combos.slice(0, 3).map((c, i) => {
              const a = findFragrance(c.a), b = findFragrance(c.b)
              return (
                <Reveal key={c.title} delay={i * 0.08}>
                  <Link to="/sochetaniya" className="flex h-full flex-col rounded-[24px] bg-background/5 p-6 ring-1 ring-background/10 transition-colors hover:bg-background/10">
                    <div className="flex -space-x-3">
                      {[a, b].map(f => f && <span key={f.slug} className="size-12 rounded-full ring-4 ring-foreground" style={{ background: f.accent }} />)}
                    </div>
                    <p className="mt-6 text-2xl font-semibold tracking-tight">{c.title}</p>
                    <p className="mt-1 text-sm text-gold-light">{a?.name} + {b?.name}</p>
                    <p className="mt-4 text-sm leading-relaxed text-background/70">{c.effect}</p>
                  </Link>
                </Reveal>
              )
            })}
          </div>
          <Link to="/sochetaniya" className="mt-10 inline-flex items-center gap-2 font-semibold text-gold-light hover:underline">Все сочетания <ArrowRight className="size-4" /></Link>
        </div>
      </section>

      <section className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-10" aria-labelledby="notes">
        <Reveal>
          <Eyebrow>Из чего сделан аромат</Eyebrow>
          <h2 id="notes" className="mt-4 max-w-3xl text-4xl font-semibold leading-[1] tracking-[-0.03em] md:text-6xl">Шестнадцать нот, <span className="font-serif italic font-medium text-gold">которые стоит знать</span></h2>
        </Reveal>
        <ul className="mt-10 flex flex-wrap gap-3">
          {notes.map((n, i) => (
            <Reveal key={n.slug} delay={i * 0.02}>
              <li><Link to={`/noty/${n.slug}`} className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-white/60 px-5 py-3 text-lg font-medium transition-colors hover:border-gold hover:bg-gold/10">
                {n.name}<span className="text-xs text-muted-foreground">{n.tier}</span>
              </Link></li>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-28 grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-[0.9fr_1.1fr] md:items-center lg:px-10" aria-labelledby="about">
        <Reveal>
          <img src="/img/irina-frame.webp" alt="Ирина Венза складывает пальцами рамку, чёрно-белый портрет" width={1024} height={1536} loading="lazy" className="aspect-[4/5] w-full rounded-[36px] object-cover object-top" />
        </Reveal>
        <Reveal delay={0.1}>
          <Eyebrow>О парфюмере</Eyebrow>
          <h2 id="about" className="mt-4 text-5xl font-semibold tracking-[-0.03em] md:text-6xl">{site.about.title}</h2>
          {site.about.text.map(p => <p key={p.slice(0, 20)} className="mt-5 text-lg leading-relaxed text-foreground/75 text-pretty">{p}</p>)}
          <ContactButtons className="mt-8" />
        </Reveal>
      </section>

      <section className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-10" aria-labelledby="steps">
        <Reveal><Eyebrow>Как заказать</Eyebrow><h2 id="steps" className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-6xl">Четыре шага до флакона</h2></Reveal>
        <ol className="mt-10 grid gap-4 md:grid-cols-4">
          {site.steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <li className="flex h-full flex-col rounded-[24px] bg-muted p-6">
                <span className="font-serif text-5xl italic text-gold">0{i + 1}</span>
                <p className="mt-8 text-xl font-semibold tracking-tight">{s.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mx-auto mt-28 grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-[0.8fr_1.2fr] lg:px-10" aria-labelledby="faq">
        <Reveal>
          <Eyebrow>Вопросы</Eyebrow>
          <h2 id="faq" className="mt-4 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">Частые вопросы</h2>
          <p className="mt-4 text-muted-foreground">А ещё — <Link to="/sovety" className="font-semibold text-foreground underline decoration-gold underline-offset-4">советы</Link>, как носить и хранить духи: {guides.length} коротких гидов.</p>
        </Reveal>
        <div className="divide-y divide-foreground/10 border-y border-foreground/10">
          {site.faq.map(item => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                {item.q}<Plus className="size-5 shrink-0 text-gold transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="mt-3 leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  )
}
