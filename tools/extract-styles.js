// Runs in a browser page. Returns a compact list of visible elements with box + key computed styles.
// Used on the original store and on the replica so tools/diff.mjs can compare them.
(() => {
  const PROPS = ['display', 'position', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-transform', 'text-align', 'text-decoration-line', 'color', 'background-color', 'background-image', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-radius', 'padding', 'margin', 'gap', 'box-shadow', 'opacity', 'object-fit', 'flex-direction', 'justify-content', 'align-items', 'grid-template-columns']
  const DEF = { position: 'static', 'font-style': 'normal', 'letter-spacing': 'normal', 'text-transform': 'none', 'text-decoration-line': 'none', 'background-color': 'rgba(0, 0, 0, 0)', 'background-image': 'none', 'border-radius': '0px', padding: '0px', margin: '0px', gap: 'normal', 'box-shadow': 'none', opacity: '1', 'object-fit': 'fill', 'flex-direction': 'row', 'justify-content': 'normal', 'align-items': 'normal', 'grid-template-columns': 'none' }
  const sx = window.scrollX, sy = window.scrollY
  const rows = []
  for (const el of document.body.querySelectorAll('*')) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|LINK|META|BR|TEMPLATE|PATH|G|DEFS|USE|CIRCLE|RECT|LINE|POLYGON|POLYLINE|ELLIPSE)$/.test(el.tagName)) continue
    const r = el.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none') continue
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim()
    const st = {}
    for (const p of PROPS) {
      let v = cs.getPropertyValue(p)
      if (p.startsWith('border-') && p !== 'border-radius' && /^0px/.test(v)) continue
      if (p === 'background-image' && v !== 'none') v = v.replace(/url\("?[^")]*\/([^/")?]+)(\?[^")]*)?"?\)/g, 'url($1)').slice(0, 120)
      if (DEF[p] !== undefined && v === DEF[p]) continue
      st[p] = v
    }
    rows.push({
      t: el.tagName.toLowerCase(),
      c: (el.getAttribute('class') || '').slice(0, 80),
      x: Math.round(r.left + sx), y: Math.round(r.top + sy), w: Math.round(r.width), h: Math.round(r.height),
      tx: own.slice(0, 60),
      img: el.tagName === 'IMG' ? (el.currentSrc || el.src).split('/').pop().split('?')[0].replace(/_\d+x\d*(?=\.)/, '') : undefined,
      s: st,
    })
  }
  return { url: location.pathname + location.search, vw: innerWidth, docH: document.documentElement.scrollHeight, rows }
})()
