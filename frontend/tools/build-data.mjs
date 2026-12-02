// Builds src/data/*.json from the captured store data in .capture/.
// Usage: node tools/build-data.mjs
import fs from 'node:fs'
import { parse } from 'node-html-parser'

const cap = (f) => JSON.parse(fs.readFileSync(new URL(`../.capture/${f}.json`, import.meta.url)))
const out = (f, d) => fs.writeFileSync(new URL(`../src/data/${f}.json`, import.meta.url), JSON.stringify(d, null, 1) + '\n')
const pages = cap('pages')

// Shopify file URL -> path relative to the store's CDN folder (files/x.png, products/x.jpg, articles/x.jpg)
export const cdnPath = (u = '') => {
  const m = String(u).match(/(?:\/s\/files\/1\/0607\/2506\/7963\/|\/cdn\/shop\/)((?:files|products|articles|collections)\/[^?"']+)/)
  return m ? decodeURIComponent(m[1]).replace(/_(\d+x\d*|\d+x|x\d+)(_crop_center)?(?=\.\w+$)/, '') : u
}
const CDN = 'https://cdn.shopify.com/s/files/1/0607/2506/7963/'
const fixHtml = (h) => h
  .replace(/(?:https?:)?\/\/brator-parts\.myshopify\.com\/cdn\/shop\/((?:files|products|articles)\/[^"'\s?]+)(\?[^"'\s]*)?/g, (_, p) => CDN + p)
  .replace(/(?:https?:)?\/\/cdn\.shopify\.com\/s\/files\/1\/0607\/2506\/7963\/([^"'\s?]+)(\?[^"'\s]*)?/g, (_, p) => CDN + p)
  .replace(/https?:\/\/brator-parts\.myshopify\.com/g, '')
  .replace(/\s(srcset|sizes|loading|data-[\w-]+)="[^"]*"/g, '')
  .trim()

// ---------- reviews per product, read from the rendered collection grid ----------
const reviews = {}
const grid = parse(pages['/collections/all'].main + pages['/collections/all?view=right-sidebar'].main)
for (const card of grid.querySelectorAll('.brator-product-single-item-area')) {
  const href = card.querySelector('a[href^="/products/"]')?.getAttribute('href')
  const n = card.querySelector('.brator-product-single-item-review p')?.text.match(/\d+/)?.[0]
  const stars = card.querySelectorAll('.brator-review .spr-icon-star, .brator-review .star-full, .brator-review svg').length
  if (href) reviews[decodeURIComponent(href.split('/products/')[1].split('?')[0])] ??= { reviews: Number(n || 0), rating: Number(n || 0) ? 4 : 0, starsSeen: stars }
}

// ---------- products ----------
const collections = cap('collections')
let extra = {}
try { extra = cap('product-extra') } catch { /* optional */ }
const products = cap('products').map((p) => ({
  handle: p.handle,
  title: p.title,
  type: p.product_type,
  vendor: p.vendor,
  tags: p.tags,
  body_html: fixHtml(p.body_html || ''),
  options: p.options.map((o) => ({ name: o.name, values: o.values })),
  variants: p.variants.map((v) => ({
    id: v.id, title: v.title, options: [v.option1, v.option2, v.option3].filter((x) => x != null),
    price: Number(v.price), compare_at_price: v.compare_at_price ? Number(v.compare_at_price) : null,
    available: v.available, sku: v.sku || '',
  })),
  images: p.images.map((i) => cdnPath(i.src)),
  collections: collections.filter((c) => c.product_handles.includes(p.handle)).map((c) => c.handle),
  created_at: p.created_at,
  spec: extra[p.handle]?.spec || [],
  stock: extra[p.handle]?.stock || 'In Stock',
  tagsText: (extra[p.handle]?.tags || []).find((t) => t.startsWith('Tags:'))?.replace(/^Tags:\s*/, '') || p.tags.join(', '),
  swatches: Object.fromEntries((extra[p.handle]?.swatches || []).map((s) => { const [k, v] = s.split('='); return [k, cdnPath(v)] })),
  ...(reviews[p.handle] ? { reviews: reviews[p.handle].reviews, rating: reviews[p.handle].rating } : { reviews: 0, rating: 0 }),
}))
out('products', products)

out('collections', collections.map((c) => ({
  handle: c.handle, title: c.title, description: c.description || '', image: c.image ? cdnPath(c.image.src) : null,
  products: c.product_handles,
})))

// ---------- blog articles ----------
const listDoc = parse(pages['/blogs/news?view=grid'].main + pages['/blogs/news'].main)
const meta = {}
for (const item of listDoc.querySelectorAll('.type-post, .brator-blog-listing-single-item-area')) {
  const href = item.querySelector('a[href^="/blogs/news/"]')?.getAttribute('href')
  if (!href) continue
  const h = href.split('/blogs/news/')[1]
  meta[h] ??= {}
  const ex = item.querySelector('p')?.text.trim()
  if (ex && !meta[h].excerpt) meta[h].excerpt = ex
  const img = item.querySelector('img')?.getAttribute('src')
  if (img && !meta[h].image) meta[h].image = cdnPath(img)
  const views = item.querySelector('.post-view-count')?.text.trim()
  if (views) meta[h].views = views
}
const articles = Object.keys(pages).filter((k) => k.startsWith('/blogs/news/')).map((k) => {
  const doc = parse(pages[k].main)
  const handle = k.split('/blogs/news/')[1]
  const header = doc.querySelector('.brator-blog-single-post-header')
  const body = doc.querySelector('.brator-blog-single-post-content')
  return {
    handle,
    title: header?.querySelector('h2')?.text.trim() || pages[k].title.split(' – ')[0],
    tag: header?.querySelector('.blog-item-tags__link')?.text.trim() || '',
    date: header?.querySelector('time')?.text.trim() || '',
    author: header?.querySelector('.post-by span')?.text.trim() || '',
    comments: header?.querySelector('.post-comments-count span')?.text.trim() || '0 Comments',
    image: cdnPath(doc.querySelector('.brator-blog-single-post-content-area > img, .brator-blog-single-post-content-area img')?.getAttribute('src') || meta[handle]?.image || ''),
    thumb: meta[handle]?.image || '',
    excerpt: meta[handle]?.excerpt || '',
    views: meta[handle]?.views || '24,2K Views',
    content_html: body ? fixHtml(body.innerHTML) : '',
    tags: doc.querySelectorAll('.blog-single-tag-area a').map((a) => a.text.trim()),
    authorBio: doc.querySelector('.brator-post-single-author-area p')?.text.trim() || '',
    authorImg: cdnPath(doc.querySelector('.brator-post-single-author-area img')?.getAttribute('src') || ''),
    prev: (() => { const a = doc.querySelectorAll('.blog-single-pagination-area a').find((x) => /previous/i.test(x.text)); return a ? a.getAttribute('href').split('/blogs/news/')[1] : null })(),
    next: (() => { const a = doc.querySelectorAll('.blog-single-pagination-area a').find((x) => /next/i.test(x.text)); return a ? a.getAttribute('href').split('/blogs/news/')[1] : null })(),
  }
})
// list excerpts and tag membership exactly as the blog list / tag pages show them
const LIST = {
  'best-car-wraps-review-buying-guide-in-2022': 'lot of great things have happened for car owners in recent times, but perhaps the most buzz-worthy',
  'best-car-wraps-review-buying-guide-in-2021': 'Alot of great things have happened for car owners in recent times, but perhaps the most buzz-worthy',
  'the-most-reliable-rv-batteries-you-ll-want': 'you own an RV, chances are high that you love combining camping/glamping and exploring',
  'best-socket-sets-in-2021': 'One of the most frustrating things about any DIY project is to be caught without',
  'best-radar-detectors-in-2021': 'Aradar detector can be an invaluable automotive accessory for those of us who may have a bit of..',
  'shopping-guide-off-road-bumpers': 'The braking system of a vehicle is an importantsafety aspect that should not be [...]',
  'best-all-season-tires': 'seems so simple; you want a set of all-season tires, but how do you choose a set when',
  'can-you-handle-one-in-your-ride': "It looks like this BMW 7-Series was the unfortunate victim of a rollover crash, with severe body damage all along the driver's side, and especially on the roof line, rear quarter panel, and front end. After removing the interior, body work master Arthur Tussik gets down to the long, tedious business of pulling, pushing, tugging, chopping, hammering, welding",
}
const ORDER = Object.keys(LIST)
articles.forEach((a) => { a.excerptList = LIST[a.handle] || a.excerpt })
articles.sort((a, b) => ORDER.indexOf(a.handle) - ORDER.indexOf(b.handle))
out('articles', articles)
console.log(`products ${products.length}, collections ${collections.length}, articles ${articles.length}`)
console.log('reviews', JSON.stringify(Object.fromEntries(Object.entries(reviews).map(([k, v]) => [k.slice(0, 25), v.reviews]))))
console.log('articles', articles.map((a) => `${a.handle} | ${a.date} | ${a.author} | img=${a.image} | thumb=${a.thumb} | ${a.content_html.length}b`).join('\n'))
