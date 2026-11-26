// Query captured computed styles.
//   node tools/styles.mjs list                         -> capture keys
//   node tools/styles.mjs <key> sections               -> full-width blocks (page structure)
//   node tools/styles.mjs <key> <yFrom> <yTo> [file]   -> meaningful elements in that vertical range
//   node tools/styles.mjs <key> /regex/ [file]         -> elements whose text/class/img matches
// [file] defaults to styles-original; use styles-replica to inspect the replica.
import fs from 'node:fs'

const args = process.argv.slice(2)
const fileArg = args.find((a) => a.startsWith('styles-')) || 'styles-original'
const rest = args.filter((a) => a !== fileArg)
const data = JSON.parse(fs.readFileSync(new URL(`../.capture/${fileArg}.json`, import.meta.url)))
if (rest[0] === 'list') { console.log(Object.keys(data).join('\n')); process.exit() }
const cap = data[rest[0]]
if (!cap) { console.error('no capture', rest[0], '\nhave:', Object.keys(data).join(', ')); process.exit(1) }

const ABBR = { 'font-family': 'ff', 'font-size': 'fs', 'font-weight': 'fw', 'line-height': 'lh', 'letter-spacing': 'ls', 'text-transform': 'tt', 'text-align': 'ta', 'text-decoration-line': 'td', color: 'c', 'background-color': 'bg', 'background-image': 'bgi', 'border-radius': 'br', padding: 'p', margin: 'm', 'box-shadow': 'sh', 'object-fit': 'of', 'flex-direction': 'fd', 'justify-content': 'jc', 'align-items': 'ai', 'grid-template-columns': 'gtc', 'border-top': 'bt', 'border-right': 'brt', 'border-bottom': 'bb', 'border-left': 'bl', 'font-style': 'fst' }
const rgb = (v) => v.replace(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g, (_, r, g, b, a) => '#' + [r, g, b].map((n) => (+n).toString(16).padStart(2, '0')).join('') + (a && a !== '1' ? '/' + a : ''))
const fmt = (r, inherited = {}) => {
  const s = Object.entries(r.s).filter(([k, v]) => !(['font-family', 'color', 'font-size', 'line-height', 'font-weight'].includes(k) && inherited[k] === v) && k !== 'display' || (k === 'display' && /flex|grid|inline/.test(v)))
    .map(([k, v]) => `${ABBR[k] || k}:${rgb(v).replace(/, sans-serif|"/g, '')}`).join(' ')
  return `${r.t}${r.c ? '.' + r.c.split(/\s+/).slice(0, 2).join('.') : ''} @${r.x},${r.y} ${r.w}x${r.h}${r.img ? ' img=' + r.img : ''}${r.tx ? ` "${r.tx}"` : ''}  ${s}`
}
const meaningful = (r) => r.tx || r.img || r.s['background-color'] || r.s['background-image'] || r.s['border-top'] || r.s['border-bottom'] || r.s['border-left'] || r.t === 'input' || r.t === 'button' || r.t === 'select' || r.t === 'textarea' || r.s['box-shadow'] || /flex|grid/.test(r.s.display || '')

console.log(`# ${rest[0]}  vw=${cap.vw} docH=${cap.docH} rows=${cap.rows.length}`)
if (rest[1] === 'sections') {
  const big = cap.rows.filter((r) => r.w >= cap.vw * 0.85 && r.h >= 30 && (r.c || r.t === 'header' || r.t === 'footer' || r.t === 'section'))
  const seen = new Set()
  for (const r of big) { const k = `${r.y}|${r.h}`; if (seen.has(k)) continue; seen.add(k); console.log(`${String(r.y).padStart(6)} h=${String(r.h).padStart(5)} ${r.t}.${r.c.split(/\s+/).slice(0, 3).join('.')} ${r.s['background-color'] ? rgb(r.s['background-color']) : ''} ${r.s.padding ? 'p:' + r.s.padding : ''}`) }
} else if (rest[1]?.startsWith('/')) {
  const re = new RegExp(rest[1].slice(1, -1), 'i')
  for (const r of cap.rows) if (re.test(r.tx + ' ' + r.c + ' ' + (r.img || ''))) console.log(fmt(r))
} else {
  const [a, b] = [Number(rest[1] ?? 0), Number(rest[2] ?? 1e9)]
  for (const r of cap.rows) if (r.y >= a && r.y < b && meaningful(r)) console.log(fmt(r))
}
