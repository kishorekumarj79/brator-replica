// Look up rules in the captured theme CSS.  node tools/css.mjs "<selector substring or /regex/>" [file]
import fs from 'node:fs'

const [q, only] = process.argv.slice(2)
const re = q.startsWith('/') ? new RegExp(q.slice(1, -1)) : null
const dir = new URL('../.capture/css/', import.meta.url)
for (const f of fs.readdirSync(dir)) {
  if (only && !f.includes(only)) continue
  const css = fs.readFileSync(new URL(f, dir), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const stack = []
  let i = 0, buf = ''
  while (i < css.length) {
    const ch = css[i]
    if (ch === '{') {
      const sel = buf.trim(); buf = ''
      if (sel.startsWith('@media') || sel.startsWith('@supports') || sel.startsWith('@layer')) { stack.push(sel); i++; continue }
      const end = css.indexOf('}', i)
      const body = css.slice(i + 1, end).trim()
      const hit = re ? re.test(sel) : sel.includes(q)
      if (hit) console.log(`${f}${stack.length ? ' ' + stack.join(' ') : ''}\n  ${sel.replace(/\s+/g, ' ')} { ${body.replace(/\s+/g, ' ')} }`)
      i = end + 1; continue
    }
    if (ch === '}') { stack.pop(); buf = ''; i++; continue }
    buf += ch; i++
  }
}
