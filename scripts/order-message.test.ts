// Самопроверка логики заказа: npx tsx scripts/order-message.test.ts
import assert from 'node:assert/strict'
import { buildOrderMessage, sanitizeCart, validateOrder } from '../src/lib/order-message'
import data from '../src/content/fragrances.json' with { type: 'json' }
const catalog = data.items

const f = catalog[0]
const form = { name: 'Анна', reply: '@anna', city: 'Пермь', comment: '', pick: false }
assert.equal(validateOrder([], form), 'Добавьте аромат в заказ или отметьте «Нужен подбор».')
assert.equal(validateOrder([], { ...form, pick: true }), null)
assert.equal(validateOrder([{ slug: f.slug, ml: 5, qty: 1 }], { ...form, name: ' ' }), 'Укажите, как к вам обращаться.')
const msg = buildOrderMessage([{ slug: f.slug, ml: 5, qty: 2 }], form, catalog as never)
assert.ok(msg.includes(`${f.brand} — ${f.name}, 5 мл × 2`) && msg.includes('Город: Пермь'))
assert.deepEqual(sanitizeCart([{ slug: f.slug, ml: 5, qty: 99 }, { slug: 'x', ml: 5, qty: 1 }, { slug: f.slug, ml: 7, qty: 1 }, null], catalog as never), [{ slug: f.slug, ml: 5, qty: 10 }])
assert.deepEqual(sanitizeCart('мусор', catalog as never), [])
console.log('order-message: ok')
