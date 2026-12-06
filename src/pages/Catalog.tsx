import { useState } from 'react'
import { FragranceCard } from '@/components/site/FragranceCard'
import { PageHead, Reveal } from '@/components/site/Reveal'
import { fragrances } from '@/lib/content'
import { useMeta } from '@/lib/useMeta'
import { cn } from '@/lib/utils'

const FILTERS = [{ id: 'all', label: 'Все' }, { id: 'women', label: 'Для неё' }, { id: 'men', label: 'Для него' }] as const

export default function Catalog() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all')
  useMeta('Ароматы: топ-5 женских и мужских — Nota Parfume', 'Культовые оригинальные ароматы во флаконах и отливантах. Пирамиды нот, настроение и повод — выберите свой и закажите у Ирины Вензы.')
  const list = fragrances.filter(f => filter === 'all' || f.gender === filter)
  return (
    <>
      <PageHead eyebrow="Каталог" title={<>Десять ароматов, <span className="font-serif italic font-medium text-gold">которые носят</span></>} lead="Пять женских и пять мужских бестселлеров. Каждый можно взять отливантом на 5, 10 или 30 мл — или полным флаконом." />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex gap-2" role="group" aria-label="Фильтр">
          {FILTERS.map(f => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={cn('rounded-full px-5 py-2.5 text-sm font-semibold transition-colors', filter === f.id ? 'bg-foreground text-background' : 'bg-muted text-foreground/70 hover:text-foreground')}>{f.label}</button>
          ))}
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((f, i) => <Reveal key={f.slug} delay={(i % 3) * 0.06}><FragranceCard f={f} /></Reveal>)}
        </div>
      </div>
    </>
  )
}
