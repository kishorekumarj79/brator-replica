import icons from './icons.json'

// Renders one of the theme's original SVG icons. Size = font-size (1em), colour = currentColor.
const clean = Object.fromEntries(Object.entries(icons).map(([k, v]) => [k, v.replace(/^<svg([^>]*?)\sfill="[^"]*"/, '<svg$1')]))

export default function Icon({ name, className = '', style }) {
  return <span aria-hidden="true" className={`ti ${className}`} style={style} dangerouslySetInnerHTML={{ __html: clean[name] || '' }} />
}
