import mongoose from 'mongoose'
import Product from '../models/Product.js'
import Category from '../models/Category.js'
import { storeMultipleImages } from '../utils/imageUpload.js'
import { formatProduct } from '../utils/formatProduct.js'
import { slugify } from '../utils/slugify.js'

function parseJsonField(val, fallback) {
  if (val === undefined || val === null || val === '') return fallback
  if (typeof val !== 'string') return val
  try {
    return JSON.parse(val)
  } catch {
    return fallback
  }
}

function buildSyncVariants(existingVariants, { sellingPrice, originalPrice, sku, stockQuantity }) {
  if (Array.isArray(existingVariants) && existingVariants.length > 0) {
    // Keep multi-variant structure if provided, ensuring stock/availability consistency
    return existingVariants.map((v, idx) => ({
      id: String(v.id || `${Date.now()}-${idx}`),
      title: v.title || 'Default Title',
      options: Array.isArray(v.options) && v.options.length ? v.options : [v.title || 'Default Title'],
      price: Number(v.price ?? sellingPrice),
      compare_at_price: v.compare_at_price !== undefined && v.compare_at_price !== null && v.compare_at_price !== '' ? Number(v.compare_at_price) : (originalPrice ?? null),
      available: stockQuantity > 0 ? (v.available !== undefined ? Boolean(v.available) : true) : false,
      sku: v.sku !== undefined ? String(v.sku) : (idx === 0 ? String(sku || '') : ''),
      stockQuantity: v.stockQuantity !== undefined ? Number(v.stockQuantity) : stockQuantity,
    }))
  }

  return [
    {
      id: String(Date.now()),
      title: 'Default Title',
      options: ['Default Title'],
      price: Number(sellingPrice),
      compare_at_price: originalPrice !== null && originalPrice !== '' && originalPrice !== undefined ? Number(originalPrice) : null,
      available: Number(stockQuantity) > 0,
      sku: String(sku || ''),
      stockQuantity: Number(stockQuantity),
    },
  ]
}

/**
 * GET /api/products
 */
export async function listProducts(req, res, next) {
  try {
    const isAdmin = Boolean(req.admin)
    const {
      category,
      categoryName,
      collection,
      featured,
      search,
      q,
      availability,
      status,
      sort = 'created-descending',
      minPrice,
      maxPrice,
      page = 1,
      limit = 100,
    } = req.query

    const query = {}

    // Non-admins only ever see active products
    if (!isAdmin) {
      query.status = 'active'
    } else if (status && ['active', 'draft'].includes(status)) {
      query.status = status
    }

    // Category filter (by ObjectId, slug, or category name)
    const catParam = category || categoryName
    if (catParam && catParam !== 'all') {
      if (mongoose.Types.ObjectId.isValid(catParam)) {
        query.category = catParam
      } else {
        const matchedCat = await Category.findOne({
          $or: [
            { slug: String(catParam).toLowerCase() },
            { name: new RegExp(`^${String(catParam).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
          ],
        }).lean()
        if (matchedCat) {
          query.category = matchedCat._id
        } else {
          return res.json({ products: [], total: 0, page: 1, pages: 1 })
        }
      }
    }

    if (collection && collection !== 'all') {
      query.collections = String(collection).toLowerCase()
    }

    if (featured === 'true') {
      query.featured = true
    }

    if (availability === 'in-stock') {
      query.stockQuantity = { $gt: 0 }
    } else if (availability === 'out-of-stock') {
      query.stockQuantity = { $lte: 0 }
    }

    if (minPrice !== undefined && minPrice !== '') {
      query.sellingPrice = { ...(query.sellingPrice || {}), $gte: Number(minPrice) }
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      query.sellingPrice = { ...(query.sellingPrice || {}), $lte: Number(maxPrice) }
    }

    const searchTerm = (search || q || '').trim()
    if (searchTerm) {
      const words = searchTerm.split(/\s+/).filter(Boolean)
      query.$and = (query.$and || []).concat(
        words.map((w) => {
          const rx = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
          return {
            $or: [{ name: rx }, { brand: rx }, { sku: rx }, { handle: rx }, { tags: rx }, { description: rx }],
          }
        })
      )
    }

    const sortMap = {
      'price-ascending': { sellingPrice: 1 },
      'price-descending': { sellingPrice: -1 },
      'created-ascending': { createdAt: 1 },
      'created-descending': { createdAt: -1 },
      'title-ascending': { name: 1 },
      'title-descending': { name: -1 },
      manual: { featured: -1, createdAt: -1 },
      relevance: { featured: -1, createdAt: -1 },
      'best-selling': { reviews: -1, createdAt: -1 },
    }
    const sortObj = sortMap[sort] || { createdAt: -1 }

    const pageNum = Math.max(1, Number(page) || 1)
    const limitNum = Math.min(200, Math.max(1, Number(limit) || 100))

    const [docs, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug status')
        .sort(sortObj)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Product.countDocuments(query),
    ])

    // For non-admins, exclude products whose category was deactivated
    const visibleDocs = isAdmin
      ? docs
      : docs.filter((d) => !d.category || d.category.status === 'active')

    res.json({
      products: visibleDocs.map(formatProduct),
      total: isAdmin ? total : visibleDocs.length,
      page: pageNum,
      pages: Math.max(1, Math.ceil((isAdmin ? total : visibleDocs.length) / limitNum)),
    })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/products/featured
 */
export async function listFeaturedProducts(req, res, next) {
  try {
    const docs = await Product.find({ status: 'active', featured: true })
      .populate('category', 'name slug status')
      .sort({ createdAt: -1 })
      .limit(24)

    const active = docs.filter((d) => !d.category || d.category.status === 'active')
    res.json({ products: active.map(formatProduct) })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/products/:id
 * Supports ObjectId or product handle.
 */
export async function getProductByIdOrHandle(req, res, next) {
  try {
    const { id } = req.params
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { handle: decodeURIComponent(id).toLowerCase() }

    const product = await Product.findOne(query).populate('category', 'name slug status')
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' })
    }

    if (!req.admin && (product.status !== 'active' || (product.category && product.category.status !== 'active'))) {
      return res.status(404).json({ message: 'Product not found.' })
    }

    res.json({ product: formatProduct(product) })
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/products/upload (Admin only)
 * Uploads multiple product images and returns URLs.
 */
export async function uploadProductImages(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please select at least one image to upload.' })
    }
    const urls = await storeMultipleImages(req.files, 'brator/products')
    res.status(201).json({ urls })
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/products (Admin only)
 */
export async function createProduct(req, res, next) {
  try {
    const {
      name,
      handle,
      category,
      description = '',
      sellingPrice,
      originalPrice,
      condition = 'New',
      brand = 'Brator',
      sku = '',
      stockQuantity = 0,
      status = 'active',
      featured = false,
    } = req.body

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Product name is required.' })
    }
    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({ message: 'A valid category is required.' })
    }
    const catDoc = await Category.findById(category)
    if (!catDoc) {
      return res.status(404).json({ message: 'Selected category does not exist.' })
    }
    if (sellingPrice === undefined || sellingPrice === '' || Number(sellingPrice) < 0) {
      return res.status(400).json({ message: 'A valid non-negative selling price is required.' })
    }

    const baseHandle = slugify(handle || name)
    if (!baseHandle) {
      return res.status(400).json({ message: 'Product handle could not be generated.' })
    }
    // Ensure handle uniqueness if not explicitly specified
    let finalHandle = baseHandle
    if (await Product.exists({ handle: finalHandle })) {
      if (handle) {
        return res.status(409).json({ message: 'A product with this handle already exists.' })
      }
      finalHandle = `${baseHandle}-${Date.now().toString().slice(-4)}`
    }

    const existingImages = parseJsonField(req.body.images, [])
    const imageList = Array.isArray(existingImages)
      ? existingImages.map((x) => String(x).trim()).filter(Boolean)
      : []

    const uploadedUrls = req.files?.length ? await storeMultipleImages(req.files, 'brator/products') : []
    const allImages = [...imageList, ...uploadedUrls]

    const parsedOriginal =
      originalPrice !== undefined && originalPrice !== null && originalPrice !== '' ? Number(originalPrice) : null
    const qtyNum = Math.max(0, Number(stockQuantity) || 0)
    const priceNum = Number(sellingPrice)

    const parsedCollections = parseJsonField(req.body.collections, [])
    const parsedTags = parseJsonField(req.body.tags, [])
    const parsedSpec = parseJsonField(req.body.spec, [])
    const parsedOptions = parseJsonField(req.body.options, [{ name: 'Title', values: ['Default Title'] }])
    const parsedVariants = parseJsonField(req.body.variants, null)

    const variants = buildSyncVariants(parsedVariants, {
      sellingPrice: priceNum,
      originalPrice: parsedOriginal,
      sku,
      stockQuantity: qtyNum,
    })

    const product = await Product.create({
      name: String(name).trim(),
      handle: finalHandle,
      category: catDoc._id,
      description: String(description),
      sellingPrice: priceNum,
      originalPrice: parsedOriginal,
      images: allImages,
      condition,
      brand: String(brand || 'Brator').trim(),
      sku: String(sku || '').trim(),
      stockQuantity: qtyNum,
      status: status === 'draft' ? 'draft' : 'active',
      featured: featured === 'true' || featured === true,
      collections: Array.isArray(parsedCollections) ? parsedCollections : [],
      tags: Array.isArray(parsedTags) ? parsedTags : [],
      options: Array.isArray(parsedOptions) && parsedOptions.length ? parsedOptions : [{ name: 'Title', values: ['Default Title'] }],
      variants,
      spec: Array.isArray(parsedSpec) ? parsedSpec : [],
    })

    await product.populate('category', 'name slug status')
    res.status(201).json({
      message: 'Product created successfully.',
      product: formatProduct(product),
    })
  } catch (err) {
    next(err)
  }
}

/**
 * PUT /api/products/:id (Admin only)
 */
export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' })
    }

    const {
      name,
      handle,
      category,
      description,
      sellingPrice,
      originalPrice,
      condition,
      brand,
      sku,
      stockQuantity,
      status,
      featured,
    } = req.body

    if (name !== undefined && String(name).trim()) product.name = String(name).trim()
    if (handle !== undefined && String(handle).trim()) product.handle = slugify(handle)

    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({ message: 'Invalid category ID.' })
      }
      const catDoc = await Category.findById(category)
      if (!catDoc) {
        return res.status(404).json({ message: 'Selected category does not exist.' })
      }
      product.category = catDoc._id
    }

    if (description !== undefined) product.description = String(description)
    if (sellingPrice !== undefined && sellingPrice !== '') product.sellingPrice = Number(sellingPrice)
    if (originalPrice !== undefined) {
      product.originalPrice = originalPrice === '' || originalPrice === null ? null : Number(originalPrice)
    }
    if (condition !== undefined) product.condition = condition
    if (brand !== undefined) product.brand = String(brand).trim()
    if (sku !== undefined) product.sku = String(sku).trim()
    if (stockQuantity !== undefined && stockQuantity !== '') {
      product.stockQuantity = Math.max(0, Number(stockQuantity) || 0)
    }
    if (status !== undefined && ['active', 'draft'].includes(status)) {
      product.status = status
    }
    if (featured !== undefined) {
      product.featured = featured === 'true' || featured === true
    }

    // Images handling (support keeping/removing/replacing URLs + uploading new files)
    if (req.body.images !== undefined || req.files?.length) {
      const existingImages = parseJsonField(req.body.images, product.images)
      const baseList = Array.isArray(existingImages)
        ? existingImages.map((x) => String(x).trim()).filter(Boolean)
        : []
      const uploadedUrls = req.files?.length ? await storeMultipleImages(req.files, 'brator/products') : []
      product.images = [...baseList, ...uploadedUrls]
    }

    if (req.body.collections !== undefined) {
      const cols = parseJsonField(req.body.collections, product.collections)
      if (Array.isArray(cols)) product.collections = cols
    }
    if (req.body.tags !== undefined) {
      const tgs = parseJsonField(req.body.tags, product.tags)
      if (Array.isArray(tgs)) product.tags = tgs
    }
    if (req.body.spec !== undefined) {
      const sp = parseJsonField(req.body.spec, product.spec)
      if (Array.isArray(sp)) product.spec = sp
    }

    // Keep simple variant synced with product price/stock/sku, or update multi-variants availability
    const parsedVariants = parseJsonField(req.body.variants, null)
    if (Array.isArray(parsedVariants) && parsedVariants.length) {
      product.variants = buildSyncVariants(parsedVariants, {
        sellingPrice: product.sellingPrice,
        originalPrice: product.originalPrice,
        sku: product.sku,
        stockQuantity: product.stockQuantity,
      })
    } else if (product.variants.length <= 1) {
      product.variants = buildSyncVariants(null, {
        sellingPrice: product.sellingPrice,
        originalPrice: product.originalPrice,
        sku: product.sku,
        stockQuantity: product.stockQuantity,
      })
    } else {
      // Update availability of multi-variant product based on overall stockQuantity
      product.variants = product.variants.map((v, idx) => ({
        ...v.toObject(),
        available: product.stockQuantity > 0,
        price: idx === 0 && sellingPrice !== undefined ? product.sellingPrice : v.price,
        compare_at_price:
          idx === 0 && originalPrice !== undefined ? product.originalPrice : v.compare_at_price,
      }))
    }

    await product.save()
    await product.populate('category', 'name slug status')
    res.json({
      message: 'Product updated successfully.',
      product: formatProduct(product),
    })
  } catch (err) {
    next(err)
  }
}

/**
 * DELETE /api/products/:id (Admin only)
 */
export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' })
    }
    await product.deleteOne()
    res.json({ message: 'Product deleted successfully.' })
  } catch (err) {
    next(err)
  }
}
