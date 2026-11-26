// Extracts the theme's SVG icons from the captured header/footer into src/components/icons.json
import fs from 'node:fs'
import { parse } from 'node-html-parser'

const chrome = JSON.parse(fs.readFileSync(new URL('../.capture/chrome.json', import.meta.url)))
const pick = (html, map) => {
  const svgs = parse(html).querySelectorAll('svg')
  return Object.fromEntries(Object.entries(map).map(([name, i]) => {
    const s = svgs[i]
    s.removeAttribute('class'); s.removeAttribute('width'); s.removeAttribute('height')
    return [name, s.outerHTML.replace(/\s+/g, ' ').replace(/> </g, '><')]
  }))
}
const icons = {
  ...pick(chrome.header, { menu: 0, search: 1, support: 2, searchIcon: 3, heart: 4, compare: 5, cart: 6, close: 8, user: 9, catMenu: 11, chevronDown: 12, trackOrder: 16, hotProduct: 17 }),
  ...pick(chrome.footer, { twitter: 0, facebook: 1, youtube: 2, instagram: 3 }),
}
fs.writeFileSync(new URL('../src/components/icons.json', import.meta.url), JSON.stringify(icons, null, 1))
for (const [k, v] of Object.entries(icons)) console.log(k.padEnd(12), v.slice(0, 110))
