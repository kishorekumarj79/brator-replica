// Print regex matches (with context) from a captured page's HTML.  node tools/grep-page.mjs <page-key> <regex> [context=80]
import fs from 'node:fs'
const [key, pattern, ctx = 80] = process.argv.slice(2)
const pages = JSON.parse(fs.readFileSync(new URL('../.capture/pages.json', import.meta.url)))
const html = key === 'chrome' ? JSON.stringify(JSON.parse(fs.readFileSync(new URL('../.capture/chrome.json', import.meta.url)))) : pages[key].main
const re = new RegExp(pattern, 'g')
let m, n = 0
while ((m = re.exec(html)) && n++ < 20) console.log('…' + html.slice(Math.max(0, m.index - ctx), m.index + m[0].length + Number(ctx)) + '…\n')
