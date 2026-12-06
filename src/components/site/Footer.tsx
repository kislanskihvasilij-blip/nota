import { Link } from 'react-router-dom'
import { CONTACTS, site } from '@/lib/content'
import { NAV } from './Header'
import { ContactButtons } from './ContactButtons'

export function Footer() {
  return (
    <footer className="mt-24 bg-foreground text-background">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.4fr_1fr_auto] lg:px-10">
        <div>
          <p className="max-w-md text-4xl font-semibold leading-tight tracking-[-0.03em] text-balance">
            Найдём <span className="font-serif italic text-gold-light">ваш</span> аромат вместе.
          </p>
          <ContactButtons className="mt-8 [&_a]:border-background/20 [&_a:hover]:bg-background [&_a:hover]:text-foreground [&_p]:text-background/60" />
        </div>
        <nav aria-label="Карта сайта" className="grid content-start gap-3 text-background/70">
          {[...NAV, { to: '/zakaz', label: 'Заказ' }].map(n => <Link key={n.to} to={n.to} className="w-fit hover:text-background">{n.label}</Link>)}
        </nav>
        <figure className="w-36">
          <img src="/img/qr-telegram.png" alt={`QR-код Telegram @${CONTACTS.telegram}`} width={160} height={160} loading="lazy" className="rounded-2xl bg-white p-1" />
          <figcaption className="mt-2 text-xs text-background/60">Наведите камеру — откроется чат</figcaption>
        </figure>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-background/10 px-4 py-6 text-xs text-background/50 sm:px-6 lg:px-10">
        <span>© {new Date().getFullYear()} Nota Parfume · {CONTACTS.name}</span>
        <span>{site.seo.description.split('.')[0]}.</span>
      </div>
    </footer>
  )
}
