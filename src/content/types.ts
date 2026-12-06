// Схема контента. Все тексты сайта живут в src/content/*.json — их правит CMS (/admin).

export type Gender = 'women' | 'men'

export interface Fragrance {
  slug: string // латиница, для URL: /aromaty/<slug>
  name: string
  brand: string
  gender: Gender
  family: string // ольфакторное семейство
  tagline: string // одна строка-крючок, до 70 знаков
  description: string // 2–3 предложения
  mood: string[] // 3 слова-настроения
  top: string[] // верхние ноты (как в notes.json → name)
  heart: string[]
  base: string[]
  whenToWear: string
  pairsWith: string // с чем сочетать
  volumes: number[] // мл
  accent: string // hex цвет обложки
}

export interface Combo {
  title: string
  a: string // slug аромата
  b: string // slug аромата
  effect: string
  howTo: string
}

export interface Note {
  slug: string
  name: string
  family: 'Цитрусовые' | 'Цветочные' | 'Древесные' | 'Восточные' | 'Гурманские' | 'Зелёные' | 'Мускусные'
  tier: 'верхняя' | 'сердечная' | 'базовая'
  origin: string
  smell: string
  character: string
  pairsWith: string[]
}

export interface Guide {
  slug: string
  title: string
  lead: string
  sections: { heading: string; text: string }[]
  tips: string[]
}

export interface SiteCopy {
  seo: { title: string; description: string }
  hero: { roles: string[]; headline: string[]; description: string }
  letter: { eyebrow: string; greeting: string; messages: string[] }
  about: { title: string; text: string[] }
  steps: { title: string; text: string }[]
  faq: { q: string; a: string }[]
}
