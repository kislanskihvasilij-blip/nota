import type { Fragrance } from '@/content/types'

export interface CartItem { slug: string; ml: number; qty: number }
export interface OrderForm { name: string; reply: string; city: string; comment: string; pick: boolean }

export const MAX_QTY = 10

// Чистая функция: из корзины и формы собирает текст сообщения для Ирины
export function buildOrderMessage(items: CartItem[], form: OrderForm, catalog: Fragrance[]): string {
  const lines = ['Здравствуйте, Ирина! Хочу оформить заказ с сайта Nota Parfume.', '']
  if (items.length) {
    lines.push('Ароматы:')
    items.forEach((item, i) => {
      const f = catalog.find(c => c.slug === item.slug)
      lines.push(`${i + 1}. ${f ? `${f.brand} — ${f.name}` : item.slug}, ${item.ml} мл × ${item.qty}`)
    })
    lines.push('')
  }
  if (form.pick) lines.push('Нужен подбор аромата.', '')
  lines.push(`Имя: ${form.name.trim()}`)
  if (form.reply.trim()) lines.push(`Как связаться: ${form.reply.trim()}`)
  if (form.city.trim()) lines.push(`Город: ${form.city.trim()}`)
  if (form.comment.trim()) lines.push(`Комментарий: ${form.comment.trim()}`)
  return lines.join('\n')
}

export function validateOrder(items: CartItem[], form: OrderForm): string | null {
  if (!form.name.trim()) return 'Укажите, как к вам обращаться.'
  if (form.name.length > 80 || form.city.length > 80 || form.reply.length > 120 || form.comment.length > 1000) return 'Слишком длинный текст в одном из полей.'
  if (!items.length && !form.pick) return 'Добавьте аромат в заказ или отметьте «Нужен подбор».'
  return null
}

// Данные из localStorage — недоверенные: оставляем только корректные позиции
export function sanitizeCart(raw: unknown, catalog: Fragrance[]): CartItem[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap(x => {
    const f = catalog.find(c => c.slug === x?.slug)
    if (!f || !f.volumes.includes(x.ml)) return []
    const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(x.qty)) || 1))
    return [{ slug: f.slug, ml: x.ml, qty }]
  })
}
