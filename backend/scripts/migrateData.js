import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import Category from '../models/Category.js'
import Product from '../models/Product.js'
import { cleanSlug } from '../utils/slugify.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../../frontend/src/data')

const FEATURED_HANDLES = new Set([
  'z23-evolution',
  'sport-performance-m58s',
  'sport-performance',
  'z23-evolution-sport',
  'amalie-oil®-premium-heavy-duty-dot-3-brake-fluid',
  'ansa®-exhaust-kit-efficient-replacement-exhaust',
  'double-drilled-and-slotted-brake-rotors',
  'evolution-drilled-and-slotted-brake-rotors',
  'pyle®-rear-view-mirror-like-camera',
  'pce®-rear-disc-brake-conversion-kit',
])

const FILTER_KEY_MAP = {
  Year: 'year',
  Make: 'make',
  Model: 'model',
  'Sub Model': 'subModel',
  Engine: 'engine',
  country: 'country',
  Height: 'height',
  width: 'width',
}

/**
 * Migrate static JSON catalog (site.json, collections.json, products.json, filters.json)
 * into MongoDB Category and Product collections. Idempotent upsert.
 */
export async function migrateData() {
  const site = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'site.json'), 'utf8'))
  const collections = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'collections.json'), 'utf8'))
  const products = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'products.json'), 'utf8'))
  const filters = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'filters.json'), 'utf8'))

  const collectionBySlug = new Map(collections.map((c) => [c.handle.toLowerCase(), c]))

  // 1. Build categories from site.categories + product types
  const categoryDefs = []
  const seenNames = new Set()

  site.categories.forEach((c, idx) => {
    const key = c.name.trim().toLowerCase()
    seenNames.add(key)
    const slug = cleanSlug(c.name)
    const colMatch = collectionBySlug.get(slug)
    categoryDefs.push({
      name: c.name.trim(),
      slug,
      description: colMatch?.description || `Browse ${c.name.trim()} automotive parts & accessories.`,
      image: c.image || colMatch?.image || '',
      status: 'active',
      showInHomeCategories: true,
      sortOrder: idx + 1,
    })
  })

  // Also ensure every product.type has a Category document in MongoDB
  let extraOrder = categoryDefs.length + 1
  for (const p of products) {
    const typeName = (p.type || 'Auto Parts').trim()
    const key = typeName.toLowerCase()
    if (!seenNames.has(key)) {
      seenNames.add(key)
      const slug = cleanSlug(typeName)
      const colMatch = collectionBySlug.get(slug)
      categoryDefs.push({
        name: typeName,
        slug,
        description: colMatch?.description || `Browse ${typeName} automotive parts & accessories.`,
        image: colMatch?.image || p.images?.[0] || '',
        status: 'active',
        showInHomeCategories: false,
        sortOrder: extraOrder++,
      })
    }
  }

  const categoryMap = new Map()
  let categoriesUpserted = 0

  for (const def of categoryDefs) {
    const doc = await Category.findOneAndUpdate(
      { slug: def.slug },
      { $setOnInsert: def },
      { new: true, upsert: true }
    )
    categoryMap.set(def.name.toLowerCase(), doc)
    categoriesUpserted++
  }

  // 2. Build per-product vehicle filter map from filters.json
  const vehicleFilterByHandle = new Map()
  for (const group of filters) {
    const targetField = FILTER_KEY_MAP[group.title]
    if (!targetField) continue
    for (const val of group.values || []) {
      for (const handle of val.products || []) {
        const entry = vehicleFilterByHandle.get(handle) || {}
        entry[targetField] = entry[targetField] || []
        if (!entry[targetField].includes(val.value)) {
          entry[targetField].push(val.value)
        }
        vehicleFilterByHandle.set(handle, entry)
      }
    }
  }

  // 3. Migrate products preserving Shopify CDN image paths, handles, prices, and variants
  let productsUpserted = 0
  for (const p of products) {
    const typeKey = (p.type || 'Auto Parts').trim().toLowerCase()
    const catDoc = categoryMap.get(typeKey) || categoryMap.values().next().value
    const primaryVariant = p.variants?.find((v) => v.available) || p.variants?.[0] || {}
    const sku = (p.variants?.find((v) => v.sku)?.sku || primaryVariant.sku || '').trim()
    const availNum = typeof p.avail === 'number' ? p.avail : p.variants?.some((v) => v.available) ? 25 : 0

    const normalizedVariants = (p.variants || []).map((v) => ({
      id: String(v.id),
      title: v.title || 'Default Title',
      options: v.options || ['Default Title'],
      price: Number(v.price ?? 0),
      compare_at_price: v.compare_at_price ? Number(v.compare_at_price) : null,
      available: availNum > 0 ? Boolean(v.available) : false,
      sku: v.sku || '',
      stockQuantity: availNum,
    }))

    const productDoc = {
      name: p.title,
      handle: p.handle.toLowerCase(),
      category: catDoc._id,
      description: p.body_html || '',
      sellingPrice: Number(primaryVariant.price ?? 0),
      originalPrice: primaryVariant.compare_at_price ? Number(primaryVariant.compare_at_price) : null,
      images: p.images || [],
      condition: 'New',
      brand: p.vendor || 'Brator',
      sku,
      stockQuantity: availNum,
      status: 'active',
      featured: FEATURED_HANDLES.has(p.handle),
      collections: (p.collections || []).map((c) => c.toLowerCase()),
      tags: p.tags || [],
      options: p.options || [{ name: 'Title', values: ['Default Title'] }],
      variants: normalizedVariants,
      spec: p.spec || [],
      swatches: p.swatches || {},
      reviews: p.reviews ?? 0,
      rating: p.rating ?? 0,
      vehicleFilters: vehicleFilterByHandle.get(p.handle) || {},
      originalCreatedAt: p.created_at ? new Date(p.created_at) : null,
    }

    await Product.findOneAndUpdate(
      { handle: productDoc.handle },
      { $setOnInsert: productDoc },
      { new: true, upsert: true }
    )
    productsUpserted++
  }

  return { categoriesUpserted, productsUpserted }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  connectDB()
    .then(async () => {
      const result = await migrateData()
      console.log(
        `Migration complete: ${result.categoriesUpserted} categories processed, ${result.productsUpserted} products processed.`
      )
      await mongoose.disconnect()
      process.exit(0)
    })
    .catch((err) => {
      console.error('Migration failed:', err.message)
      process.exit(1)
    })
}
