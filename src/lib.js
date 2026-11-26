import products from './data/products.json'
import collections from './data/collections.json'

// Images are served from the store's public Shopify CDN (not copied into this repo).
const CDN = 'https://cdn.shopify.com/s/files/1/0607/2506/7963/'
export const cdn = (path, width) => (path?.startsWith('http') ? path : CDN + path) + (width ? `?width=${width}` : '')

export const money = (n, usd = false) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + (usd ? ' USD' : '')

// ---- products ----
export const productUrl = (p) => `/products/${p.handle}`
export const getProduct = (handle) => products.find((p) => p.handle === handle)
export const firstVariant = (p) => p.variants.find((v) => v.available) || p.variants[0]
export const price = (p) => firstVariant(p).price
export const compareAt = (p) => {
  const v = firstVariant(p)
  return v.compare_at_price && v.compare_at_price > v.price ? v.compare_at_price : null
}
export const soldOut = (p) => !p.variants.some((v) => v.available)
export const pctOff = (p) => (compareAt(p) ? Math.round((1 - price(p) / compareAt(p)) * 100) : 0)
// the theme only shows the "% OFF" badge for discounts of 10% or more (e.g. 9% off shows none)
export const offBadge = (p) => (pctOff(p) >= 10 ? `${pctOff(p)}% OFF` : '')
export const findVariant = (p, opts) => p.variants.find((v) => v.options.every((o, i) => o === opts[i])) || null
export const typeUrl = (type) => `/collections/types?q=${encodeURIComponent(type)}`

// ---- collections ----
export const getCollection = (handle) => collections.find((c) => c.handle === handle)
export const inCollection = (handle) => {
  const c = getCollection(handle)
  return c ? c.products.map(getProduct).filter(Boolean) : []
}
export const byHandles = (handles) => handles.map(getProduct).filter(Boolean)

export { products, collections }
