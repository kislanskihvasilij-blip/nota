import type { Combo, Fragrance, Guide, Note, SiteCopy } from '@/content/types'
import fragrancesJson from '@/content/fragrances.json'
import notesJson from '@/content/notes.json'
import guidesJson from '@/content/guides.json'
import combosJson from '@/content/combos.json'
import siteJson from '@/content/site.json'

export const fragrances = fragrancesJson.items as Fragrance[]
export const notes = notesJson.items as Note[]
export const guides = guidesJson.items as Guide[]
export const combos = combosJson.items as Combo[]
export const site = siteJson as SiteCopy

export const findFragrance = (slug?: string) => fragrances.find(f => f.slug === slug)
export const findNote = (slug?: string) => notes.find(n => n.slug === slug)
export const noteByName = (name: string) => notes.find(n => n.name.toLowerCase() === name.toLowerCase())
export const fragrancesWithNote = (name: string) =>
  fragrances.filter(f => [...f.top, ...f.heart, ...f.base].some(n => n.toLowerCase() === name.toLowerCase()))

export const CONTACTS = {
  name: 'Ирина Венза',
  telegram: 'irina_venza',
  telegramUrl: 'https://t.me/irina_venza',
  phone: '+79226556676',
  phoneLabel: '+7 922 655-66-76',
  // shortcut: у MAX нет публичной ссылки «написать по номеру»; ведём на сайт MAX, номер копируется в буфер
  maxUrl: 'https://max.ru/',
}
