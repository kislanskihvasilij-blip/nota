import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { fragrances } from '@/lib/content'
import { MAX_QTY, sanitizeCart, type CartItem } from '@/lib/order-message'

const KEY = 'nota-cart'

interface CartApi {
  items: CartItem[]
  count: number
  add: (slug: string, ml: number) => void
  setQty: (slug: string, ml: number, qty: number) => void
  remove: (slug: string, ml: number) => void
  clear: () => void
}

const CartContext = createContext<CartApi | null>(null)

const load = (): CartItem[] => {
  try { return sanitizeCart(JSON.parse(localStorage.getItem(KEY) ?? '[]'), fragrances) } catch { return [] }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* приватный режим: корзина живёт до закрытия вкладки */ }
  }, [items])

  const api = useMemo<CartApi>(() => {
    const same = (i: CartItem, slug: string, ml: number) => i.slug === slug && i.ml === ml
    return {
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      add: (slug, ml) => setItems(prev => prev.some(i => same(i, slug, ml))
        ? prev.map(i => same(i, slug, ml) ? { ...i, qty: Math.min(MAX_QTY, i.qty + 1) } : i)
        : [...prev, { slug, ml, qty: 1 }]),
      setQty: (slug, ml, qty) => setItems(prev => prev.map(i => same(i, slug, ml) ? { ...i, qty: Math.min(MAX_QTY, Math.max(1, qty)) } : i)),
      remove: (slug, ml) => setItems(prev => prev.filter(i => !same(i, slug, ml))),
      clear: () => setItems([]),
    }
  }, [items])

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart вне CartProvider')
  return ctx
}
