/**
 * Format a Mongoose Product document into a consistent JSON response
 * supporting both the Admin API contract and Brator Storefront components.
 */
export function formatProduct(doc) {
  if (!doc) return null
  const p = doc.toObject ? doc.toObject() : doc
  const categoryObj = p.category && typeof p.category === 'object' ? p.category : null
  const categoryName = categoryObj?.name || p.type || ''
  const categorySlug = categoryObj?.slug || ''
  const categoryId = categoryObj?._id || p.category

  const hasVariants = Array.isArray(p.variants) && p.variants.length > 0
  const variants = hasVariants
    ? p.variants
    : [
        {
          id: `${p._id}-default`,
          title: 'Default Title',
          options: ['Default Title'],
          price: p.sellingPrice,
          compare_at_price: p.originalPrice || null,
          available: (p.stockQuantity ?? 0) > 0,
          sku: p.sku || '',
          stockQuantity: p.stockQuantity ?? 0,
        },
      ]

  const totalStock = p.stockQuantity ?? 0
  const anyVariantAvailable = variants.some((v) => v.available) && totalStock > 0

  return {
    _id: p._id,
    name: p.name,
    title: p.name,
    handle: p.handle,
    category: categoryObj
      ? { _id: categoryObj._id, name: categoryObj.name, slug: categoryObj.slug, status: categoryObj.status }
      : categoryId,
    categoryId,
    categorySlug,
    type: categoryName,
    description: p.description || '',
    body_html: p.description || '',
    sellingPrice: p.sellingPrice,
    originalPrice: p.originalPrice ?? null,
    images: p.images || [],
    condition: p.condition || 'New',
    brand: p.brand || 'Brator',
    vendor: p.brand || 'Brator',
    sku: p.sku || variants[0]?.sku || '',
    stockQuantity: totalStock,
    avail: totalStock,
    stock: anyVariantAvailable ? 'In Stock' : 'Stock Out',
    status: p.status || 'active',
    featured: Boolean(p.featured),
    collections: p.collections || [],
    tags: p.tags || [],
    tagsText: (p.tags || []).join(', '),
    options: p.options?.length ? p.options : [{ name: 'Title', values: ['Default Title'] }],
    variants,
    spec: p.spec?.length
      ? p.spec
      : [
          ['Brand', p.brand || 'Brator'],
          ['Condition', p.condition || 'New'],
          ['SKU', p.sku || 'N/A'],
        ],
    swatches: p.swatches || {},
    reviews: p.reviews ?? 0,
    rating: p.rating ?? 0,
    vehicleFilters: p.vehicleFilters || {},
    created_at: (p.originalCreatedAt || p.createdAt || new Date()).toISOString(),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }
}
