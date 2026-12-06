// Пререндер статических HTML-страниц и sitemap.xml после `vite build`.
// Запуск: node scripts/prerender.mjs (cwd = корень проекта, нужен готовый dist/).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const SITE = (process.env.SITE_URL || 'https://nota-parfume.vercel.app').replace(/\/+$/, '')
const ROOT = process.cwd()
const DIST = path.join(ROOT, 'dist')
const CONTENT = path.join(ROOT, 'src', 'content')
const OG_IMAGE = `${SITE}/img/irina-sunset.webp`
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DESC_MAX = 160

function fail(message) {
  console.error(`prerender: ${message}`)
  process.exit(1)
}

function localDate() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Обрезает текст по границе слова; с многоточием итог не длиннее max.
function clip(text, max = DESC_MAX) {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  const at = cut.lastIndexOf(' ')
  return (at > 0 ? cut.slice(0, at) : cut).replace(/[\s,;:—–-]+$/, '') + '…'
}

const urlOf = (route) => (route === '/' ? `${SITE}/` : `${SITE}${route}`)

function readJson(name) {
  const file = path.join(CONTENT, `${name}.json`)
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (err) {
    fail(`не удалось прочитать ${path.relative(ROOT, file)}: ${err.message}`)
  }
}

// Проверка контента на границе: CMS может записать что угодно.
function requireItems(list, name, fields) {
  if (!Array.isArray(list)) fail(`${name}.json: ожидался массив`)
  list.forEach((item, i) => {
    for (const field of fields) {
      if (typeof item?.[field] !== 'string' || !item[field].trim()) {
        fail(`${name}.json: у элемента #${i} нет поля "${field}"`)
      }
    }
    if (!SLUG_RE.test(item.slug)) fail(`${name}.json: некорректный slug "${item.slug}" (элемент #${i})`)
  })
}

function requireSite(site) {
  for (const field of ['title', 'description']) {
    if (typeof site?.seo?.[field] !== 'string' || !site.seo[field].trim()) {
      fail(`site.json: нет поля seo.${field}`)
    }
  }
}

function storeJsonLd(site) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: 'Nota Parfume',
    url: urlOf('/'),
    image: OG_IMAGE,
    description: site.seo.description,
    telephone: '+7 922 655-66-76',
    founder: { '@type': 'Person', name: 'Ирина Венза' },
    sameAs: ['https://t.me/irina_venza'],
  }
}

function buildPages(site, fragrances, notes, guides) {
  const staticPages = [
    { route: '/', title: site.seo.title, description: site.seo.description, type: 'website', jsonLd: storeJsonLd(site) },
    {
      route: '/aromaty',
      title: 'Каталог ароматов — Nota Parfume',
      description: 'Каталог оригинальных ароматов Ирины Вензы: женские и мужские парфюмы с описанием, нотами и советами, как выбрать.',
      type: 'website',
    },
    {
      route: '/sochetaniya',
      title: 'Сочетания ароматов — Nota Parfume',
      description: 'Готовые пары ароматов, которые усиливают или смягчают друг друга: что получится и как их наносить.',
      type: 'website',
    },
    {
      route: '/noty',
      title: 'Ноты в парфюмерии — словарь ароматов | Nota Parfume',
      description: 'Словарь парфюмерных нот: как пахнет каждая, из чего складывается аромат и с чем сочетается.',
      type: 'website',
    },
    {
      route: '/sovety',
      title: 'Советы по выбору парфюма — Nota Parfume',
      description: 'Практические советы Ирины Вензы: как выбрать аромат, как его наносить и как сочетать ароматы в быту.',
      type: 'website',
    },
    {
      route: '/zakaz',
      title: 'Заказать парфюм у Ирины Вензы — Nota Parfume',
      description: 'Заказ оригинального парфюма и отливантов лично у Ирины Вензы. Напишите в Telegram или MAX, подберём аромат.',
      type: 'website',
    },
  ]

  const fragrancePages = fragrances.map((f) => ({
    route: `/aromaty/${f.slug}`,
    title: `${f.name} ${f.brand} — заказать у Ирины Вензы | Nota Parfume`,
    description: clip(f.description),
    type: 'product',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: f.name,
      brand: { '@type': 'Brand', name: f.brand },
      description: f.description,
      image: OG_IMAGE,
    },
  }))

  const notePages = notes.map((n) => ({
    route: `/noty/${n.slug}`,
    title: `Нота ${n.name} в парфюмерии — как пахнет и с чем сочетается`,
    description: clip(n.smell),
    type: 'website',
  }))

  const guidePages = guides.map((g) => ({
    route: `/sovety/${g.slug}`,
    title: `${g.title} — Nota Parfume`,
    description: clip(g.lead),
    type: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: g.title,
      description: g.lead,
    },
  }))

  return [...staticPages, ...fragrancePages, ...notePages, ...guidePages]
}

function headTags(page) {
  const url = urlOf(page.route)
  const lines = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:type" content="${page.type}" />`,
    '<meta property="og:locale" content="ru_RU" />',
    `<meta property="og:image" content="${esc(OG_IMAGE)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
  ]
  if (page.jsonLd) {
    // "<" экранируем, чтобы строка не могла закрыть <script> раньше времени.
    const json = JSON.stringify(page.jsonLd).replace(/</g, '\\u003c')
    lines.push(`<script type="application/ld+json">${json}</script>`)
  }
  return lines.map((line) => `    ${line}`).join('\n')
}

// Функции-замены вместо строк: в описаниях может встретиться "$".
function stamp(template, page) {
  const metaDescription = `<meta name="description" content="${esc(page.description)}" />`
  const descRe = /<meta\s+name="description"[^>]*>/i
  const withTitle = template.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${esc(page.title)}</title>`)
  const withDesc = descRe.test(withTitle)
    ? withTitle.replace(descRe, () => metaDescription)
    : withTitle.replace('</head>', () => `    ${metaDescription}\n  </head>`)
  return withDesc.replace(/\s*<\/head>/, () => `\n${headTags(page)}\n  </head>`)
}

function sitemap(pages) {
  const urls = pages.map(
    (p) => `  <url>\n    <loc>${esc(urlOf(p.route))}</loc>\n    <lastmod>${localDate()}</lastmod>\n  </url>`,
  )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

function main() {
  const templatePath = path.join(DIST, 'index.html')
  if (!existsSync(templatePath)) fail('dist/index.html не найден — сначала выполните vite build')
  const template = readFileSync(templatePath, 'utf8')
  if (!/<title>/i.test(template) || !template.includes('</head>')) {
    fail('dist/index.html: не найдены <title> или </head>')
  }

  const site = readJson('site')
  requireSite(site)
  const fragrances = readJson('fragrances').items
  requireItems(fragrances, 'fragrances', ['slug', 'name', 'brand', 'description'])
  const notes = readJson('notes').items
  requireItems(notes, 'notes', ['slug', 'name', 'smell'])
  const guides = readJson('guides').items
  requireItems(guides, 'guides', ['slug', 'title', 'lead'])

  const pages = buildPages(site, fragrances, notes, guides)
  for (const page of pages) {
    const file =
      page.route === '/' ? templatePath : path.join(DIST, page.route.slice(1), 'index.html')
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, stamp(template, page), 'utf8')
  }
  writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap(pages), 'utf8')
  console.log(`prerender: создано ${pages.length} HTML-страниц и sitemap.xml (${SITE})`)
}

try {
  main()
} catch (err) {
  fail(err.stack || String(err))
}
