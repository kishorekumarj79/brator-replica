// Images are served from Shopify CDN (migrated assets), Cloudinary URLs, or backend /uploads.
const CDN = 'https://cdn.shopify.com/s/files/1/0607/2506/7963/'

export const cdn = (path, width) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    if (width && path.includes('cdn.shopify.com') && !path.includes('?')) {
      return `${path}?width=${width}`
    }
    return path
  }
  if (path.startsWith('/uploads/') || path.startsWith('data:') || path.startsWith('blob:')) {
    return path
  }
  return CDN + path + (width ? `?width=${width}` : '')
}

export const money = (n, usd = false) =>
  '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + (usd ? ' USD' : '')

// ---- products ----
export const productUrl = (p) => `/products/${encodeURIComponent(p.handle)}`

export const firstVariant = (p) => {
  if (!p?.variants?.length) {
    return {
      id: `${p?._id || p?.handle}-default`,
      title: 'Default Title',
      options: ['Default Title'],
      price: p?.sellingPrice ?? 0,
      compare_at_price: p?.originalPrice ?? null,
      available: (p?.stockQuantity ?? 0) > 0,
      sku: p?.sku || '',
    }
  }
  return p.variants.find((v) => v.available) || p.variants[0]
}

export const price = (p) => Number(firstVariant(p).price ?? p?.sellingPrice ?? 0)

export const compareAt = (p) => {
  const v = firstVariant(p)
  const cmp = v.compare_at_price ?? p?.originalPrice
  return cmp && cmp > price(p) ? Number(cmp) : null
}

export const soldOut = (p) => {
  if (typeof p?.stockQuantity === 'number' && p.stockQuantity <= 0) return true
  if (!p?.variants?.length) return (p?.stockQuantity ?? 0) <= 0
  return !p.variants.some((v) => v.available)
}

export const pctOff = (p) => (compareAt(p) ? Math.round((1 - price(p) / compareAt(p)) * 100) : 0)

// the theme only shows the "% OFF" badge for discounts of 10% or more (e.g. 9% off shows none)
export const offBadge = (p) => (pctOff(p) >= 10 ? `${pctOff(p)}% OFF` : '')

export const findVariant = (p, opts) =>
  p?.variants?.find((v) => v.options?.every((o, i) => o === opts[i])) || null

export const typeUrl = (type) => `/collections/types?q=${encodeURIComponent(type)}`
