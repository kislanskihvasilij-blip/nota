import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { ContactButtons } from '@/components/site/ContactButtons'
import { PageHead } from '@/components/site/Reveal'
import { CONTACTS, findFragrance, fragrances } from '@/lib/content'
import { useCart } from '@/lib/order'
import { buildOrderMessage, validateOrder, type OrderForm } from '@/lib/order-message'
import { useMeta } from '@/lib/useMeta'

const field = 'mt-2 w-full rounded-2xl border border-foreground/15 bg-white/70 px-4 py-3 text-base outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30'

export default function Order() {
  useMeta('Оформить заказ — Nota Parfume', 'Соберите заказ и отправьте его Ирине Вензе в Telegram или MAX. Наличие и стоимость она подтвердит лично.')
  const cart = useCart()
  const [form, setForm] = useState<OrderForm>({ name: '', reply: '', city: '', comment: '', pick: false })
  const [ready, setReady] = useState(false)
  const error = validateOrder(cart.items, form)
  const message = useMemo(() => buildOrderMessage(cart.items, form, fragrances), [cart.items, form])
  const set = (k: keyof OrderForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }))

  return (
    <>
      <PageHead eyebrow="Заказ" title={<>Соберите заказ — <span className="font-serif italic font-medium text-gold">Ирина ответит лично</span></>} lead="Без оплаты на сайте. Вы отправляете список в мессенджер, Ирина подтверждает наличие, объём и стоимость." />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
        <section aria-labelledby="cart-title" className="rounded-[32px] bg-muted p-6 md:p-8">
          <h2 id="cart-title" className="text-2xl font-semibold tracking-tight">Ваш заказ</h2>
          {cart.items.length === 0 ? (
            <p className="mt-4 text-muted-foreground">Пока пусто. <Link to="/aromaty" className="font-semibold text-foreground underline decoration-gold underline-offset-4">Выберите аромат</Link> или отметьте ниже, что нужен подбор.</p>
          ) : (
            <ul className="mt-6 divide-y divide-foreground/10">
              {cart.items.map(item => {
                const f = findFragrance(item.slug)
                if (!f) return null
                return (
                  <li key={`${item.slug}-${item.ml}`} className="flex items-center gap-4 py-4">
                    <span className="size-12 shrink-0 rounded-2xl" style={{ background: f.accent }} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <Link to={`/aromaty/${f.slug}`} className="block truncate font-semibold">{f.brand} {f.name}</Link>
                      <span className="text-sm text-muted-foreground">{item.ml} мл</span>
                    </div>
                    <div className="flex items-center rounded-full bg-background">
                      <button type="button" aria-label="Меньше" onClick={() => cart.setQty(item.slug, item.ml, item.qty - 1)} className="grid size-9 place-items-center"><Minus className="size-4" /></button>
                      <span className="w-6 text-center text-sm font-semibold" aria-label="Количество">{item.qty}</span>
                      <button type="button" aria-label="Больше" onClick={() => cart.setQty(item.slug, item.ml, item.qty + 1)} className="grid size-9 place-items-center"><Plus className="size-4" /></button>
                    </div>
                    <button type="button" aria-label={`Убрать ${f.name}`} onClick={() => cart.remove(item.slug, item.ml)} className="grid size-9 place-items-center rounded-full hover:bg-background"><Trash2 className="size-4" /></button>
                  </li>
                )
              })}
            </ul>
          )}
          <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-2xl bg-background p-4">
            <input type="checkbox" checked={form.pick} onChange={set('pick')} className="size-5 accent-[#b8893a]" />
            <span><span className="font-semibold">Нужен подбор аромата</span><span className="block text-sm text-muted-foreground">Опишите в комментарии, что любите и для какого повода.</span></span>
          </label>
        </section>

        <section aria-labelledby="form-title" className="rounded-[32px] border border-foreground/10 p-6 md:p-8">
          <h2 id="form-title" className="text-2xl font-semibold tracking-tight">Контакты</h2>
          <form className="mt-4 space-y-4" onSubmit={e => { e.preventDefault(); setReady(true) }} noValidate>
            <label className="block text-sm font-semibold">Как к вам обращаться *<input required maxLength={80} autoComplete="given-name" value={form.name} onChange={set('name')} className={field} /></label>
            <label className="block text-sm font-semibold">Ваш Telegram или телефон<input maxLength={120} value={form.reply} onChange={set('reply')} placeholder="@username или +7…" className={field} /></label>
            <label className="block text-sm font-semibold">Город<input maxLength={80} autoComplete="address-level2" value={form.city} onChange={set('city')} className={field} /></label>
            <label className="block text-sm font-semibold">Комментарий<textarea maxLength={1000} rows={3} value={form.comment} onChange={set('comment')} placeholder="Повод, любимые ароматы, пожелания по доставке" className={field} /></label>
            {ready && error && <p className="text-sm text-red-700" role="alert">{error}</p>}
            <button type="submit" className="h-12 w-full rounded-full bg-foreground font-semibold text-background transition-transform hover:scale-[1.01]">Подготовить сообщение</button>
          </form>
          {ready && !error && (
            <div className="mt-6">
              <p className="text-sm font-semibold">Сообщение для Ирины</p>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-2xl bg-muted p-4 font-sans text-sm">{message}</pre>
              <p className="mt-3 text-sm text-muted-foreground">Нажмите кнопку мессенджера — текст скопируется, останется вставить его в чат с Ириной ({CONTACTS.phoneLabel}).</p>
              <ContactButtons className="mt-4" message={message} />
            </div>
          )}
        </section>
      </div>
    </>
  )
}
