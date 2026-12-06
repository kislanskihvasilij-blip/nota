import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { useCart } from '@/lib/order'
import { cn } from '@/lib/utils'

export const NAV = [
  { to: '/aromaty', label: 'Ароматы' },
  { to: '/sochetaniya', label: 'Сочетания' },
  { to: '/noty', label: 'Ноты' },
  { to: '/sovety', label: 'Советы' },
]

export function Header() {
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-foreground/5 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link to="/" aria-label="Nota Parfume — на главную" className="shrink-0">
          <img src="/logo.svg" alt="" width={456} height={236} className="h-10 w-auto" />
        </Link>
        <nav aria-label="Разделы" className="hidden items-center gap-1 rounded-full bg-muted/70 p-1 md:flex">
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => cn('rounded-full px-4 py-2 text-sm font-medium transition-colors', isActive ? 'bg-foreground text-background' : 'text-foreground/70 hover:text-foreground')}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/zakaz" className="relative inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-transform hover:scale-[1.03]">
            <ShoppingBag className="size-4" aria-hidden />
            <span>Заказ</span>
            {count > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] text-foreground" aria-label={`в заказе ${count}`}>{count}</span>}
          </Link>
          <button type="button" className="grid size-10 place-items-center rounded-full bg-muted md:hidden" aria-expanded={open} aria-label={open ? 'Закрыть меню' : 'Открыть меню'} onClick={() => setOpen(o => !o)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Разделы" className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col gap-2 bg-background px-6 pt-6 md:hidden">
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)} className="border-b border-foreground/10 py-4 text-3xl font-semibold tracking-tight">{n.label}</NavLink>
          ))}
          <NavLink to="/zakaz" onClick={() => setOpen(false)} className="py-4 text-3xl font-semibold tracking-tight text-gold">Оформить заказ</NavLink>
        </nav>
      )}
    </header>
  )
}
