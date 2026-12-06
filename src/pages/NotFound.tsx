import { Link } from 'react-router-dom'
import { useMeta } from '@/lib/useMeta'

export default function NotFound() {
  useMeta('Страница не найдена — Nota Parfume')
  return (
    <section className="mx-auto max-w-3xl px-4 py-32 text-center">
      <p className="font-serif text-8xl italic text-gold">404</p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight">Этот аромат выветрился</h1>
      <p className="mt-4 text-muted-foreground">Страницы нет, но ароматы на месте.</p>
      <Link to="/aromaty" className="mt-8 inline-flex h-12 items-center rounded-full bg-foreground px-6 font-semibold text-background">В каталог</Link>
    </section>
  )
}
