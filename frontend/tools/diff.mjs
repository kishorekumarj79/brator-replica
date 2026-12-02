// Compare original vs replica captures, matching elements by their own text (in document order).
//   node tools/diff.mjs <key> [yFrom] [yTo] [--all]
// Prints elements missing from the replica and property differences beyond tolerance.
import fs from 'node:fs'

const [key, ...rest] = process.argv.slice(2)
const flags = rest.filter((a) => a.startsWith('--'))
const [yFrom = -1, yTo = 1e9] = rest.filter((a) => !a.startsWith('--')).map(Number)
const load = (f) => JSON.parse(fs.readFileSync(new URL(`../.capture/${f}.json`, import.meta.url)))
const O = load('styles-original')[key], R = load('styles-replica')[key]
if (!O || !R) { console.error('missing capture for', key, !O ? '(original)' : '(replica)'); process.exit(1) }

const norm = (t) => t.replace(/[’']/g, "'").replace(/\s+/g, ' ').trim().toLowerCase()
const rgb = (v = '') => v.replace(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g, (_, r, g, b, a) => '#' + [r, g, b].map((n) => (+n).toString(16).padStart(2, '0')).join('') + (a && a !== '1' ? '/' + a : ''))
const ff = (v = '') => v.split(',')[0].replace(/"/g, '').trim()
const PX = 3 // position/size tolerance in px
const props = ['font-size', 'font-weight', 'line-height', 'color', 'text-transform', 'letter-spacing', 'background-color', 'font-style', 'text-decoration-line']

const skip = /svg-loading|visually-hidden|wpl-|compa-|search-overlay|slide-menu|mobile-menu/
const textRows = (cap) => cap.rows.filter((r) => r.tx && !skip.test(r.c))
const rRows = textRows(R)
const used = new Set()
const dx = (() => { // global horizontal offset estimate is not applied; we report raw coordinates
  return 0
})()
let missing = 0, diffs = 0, ok = 0, lastDy = 0
for (const o of textRows(O)) {
  if (o.y < yFrom || o.y >= yTo) continue
  if (o.x + o.w <= 0 || o.x >= O.vw) continue // off-screen slider clones
  const n = norm(o.tx)
  let best = -1, bestD = 1e9
  rRows.forEach((r, i) => {
    if (used.has(i) || norm(r.tx) !== n) return
    const d = Math.abs(r.y - o.y) + Math.abs(r.x - o.x)
    if (d < bestD) { bestD = d; best = i }
  })
  const label = `"${o.tx.slice(0, 40)}" ${o.t}@${o.x},${o.y}`
  if (best < 0) { missing++; console.log(`MISSING  ${label}`); continue }
  used.add(best)
  const r = rRows[best]
  const out = []
  const dy = r.y - o.y
  if (Math.abs(dy - lastDy) > PX) { out.push(`SHIFT Δy ${lastDy}→${dy}`); lastDy = dy }
  for (const k of ['x', 'w', 'h']) if (Math.abs(o[k] - r[k]) > PX) out.push(`${k} ${o[k]}→${r[k]}`)
  for (const p of props) {
    let a = o.s[p] || '', b = r.s[p] || ''
    if (p === 'line-height' && a && b && Math.abs(parseFloat(a) - parseFloat(b)) < 1) continue
    if (a !== b) out.push(`${p} ${rgb(a) || '∅'}→${rgb(b) || '∅'}`)
  }
  if (ff(o.s['font-family']) !== ff(r.s['font-family'])) out.push(`font ${ff(o.s['font-family'])}→${ff(r.s['font-family'])}`)
  if (out.length) { diffs++; console.log(`DIFF     ${label}  ${out.join(' | ')}`) } else { ok++; if (flags.includes('--all')) console.log(`OK       ${label}`) }
}
const extra = rRows.filter((r, i) => !used.has(r) && !used.has(i) && r.y >= yFrom && r.y < yTo)
console.log(`\n${key}: ok ${ok}, diff ${diffs}, missing ${missing}; original docH ${O.docH} vs replica ${R.docH}; replica-only text rows ${extra.length}`)
if (flags.includes('--extra')) extra.forEach((r) => console.log(`EXTRA    "${r.tx.slice(0, 40)}" ${r.t}@${r.x},${r.y}`))
