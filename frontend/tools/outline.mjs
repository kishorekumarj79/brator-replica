// Prints a compact outline of a captured page: node tree with short class names, text and images.
// Usage: node tools/outline.mjs <pages-key | chrome.header | chrome.footer | password> [maxDepth]
import fs from 'node:fs'
import { parse } from 'node-html-parser'

const [key, maxDepthArg] = process.argv.slice(2)
const cap = (f) => JSON.parse(fs.readFileSync(new URL(`../.capture/${f}.json`, import.meta.url)))
let html
if (key === 'password') html = cap('passwordFull')
else if (key.startsWith('chrome.')) html = cap('chrome')[key.split('.')[1]]
else html = cap('pages')[key].main

const root = parse(html, { comment: false })
root.querySelectorAll('script,style,noscript,svg,link,template').forEach((n) => n.remove())
const maxDepth = Number(maxDepthArg || 40)
const SKIP = /^(shopify-section|row|col-|container|swiper-|splide__(track|list)|d-|justify|align|g-|p[tbxy]?-|m[tbxy]?-)/
const out = []

function label(el) {
  const cls = (el.getAttribute('class') || '').split(/\s+/).filter((c) => c && !SKIP.test(c)).slice(0, 3).join('.')
  const bits = [el.rawTagName + (cls ? '.' + cls : '')]
  const id = el.getAttribute('id'); if (id && !/^shopify-section/.test(id)) bits.push('#' + id.slice(0, 30))
  if (el.rawTagName === 'img') bits.push('img=' + (el.getAttribute('src') || el.getAttribute('data-src') || '').split('/').pop().split('?')[0])
  if (el.rawTagName === 'a') bits.push('href=' + (el.getAttribute('href') || '').slice(0, 60))
  for (const a of ['type', 'name', 'placeholder', 'style']) { const v = el.getAttribute(a); if (v) bits.push(`${a}=${v.slice(0, 80)}`) }
  const own = el.childNodes.filter((c) => c.nodeType === 3).map((c) => c.text.trim()).join(' ').replace(/\s+/g, ' ')
  if (own) bits.push(`"${own.slice(0, 90)}"`)
  return bits.join(' ')
}

function walk(el, depth) {
  if (depth > maxDepth) return
  const kids = el.childNodes.filter((c) => c.nodeType === 1)
  const own = el.childNodes.some((c) => c.nodeType === 3 && c.text.trim())
  const boring = el.rawTagName === 'div' && kids.length === 1 && !own && !(el.getAttribute('style'))
  if (el.rawTagName && !boring) out.push('  '.repeat(depth) + label(el))
  for (const k of kids) walk(k, boring ? depth : depth + 1)
}
for (const k of root.childNodes.filter((c) => c.nodeType === 1)) walk(k, 0)

// collapse identical consecutive sibling subtrees (sliders repeat items)
const lines = []
for (const l of out) { if (lines.length && lines.at(-1).line === l) lines.at(-1).n++; else lines.push({ line: l, n: 1 }) }
console.log(lines.map((x) => x.line + (x.n > 1 ? `   (x${x.n})` : '')).join('\n'))
