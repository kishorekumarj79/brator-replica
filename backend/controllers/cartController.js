import mongoose from 'mongoose'
import Cart from '../models/Cart.js'
import Product from '../models/Product.js'
import { formatProduct } from '../utils/formatProduct.js'

function resolveVariant(product, variantId) {
  const variants = product.variants || []
  if (variantId) {
    const found = variants.find((v) => String(v.id) === String(variantId))
    if (found) return found
  }
  return (
    variants.find((v) => v.available) ||
    variants[0] || {
      id: `${product._id}-default`,
      title: 'Default Title',
      price: product.sellingPrice,
      compare_at_price: product.originalPrice ?? null,
      available: product.stockQuantity > 0,
      sku: product.sku || '',
    }
  )
}

async function buildCartResponse(cartDoc) {
  if (!cartDoc) return { items: [], count: 0, subtotal: 0 }

  await cartDoc.populate({
    path: 'items.product',
    populate: { path: 'category', select: 'name slug status' },
  })

  const validItems = []
  let changed = false

  for (const item of cartDoc.items) {
    const prod = item.product
    if (!prod || prod.status !== 'active' || (prod.category && prod.category.status !== 'active')) {
      changed = true
      continue
    }
    const formatted = formatProduct(prod)
    const variant = resolveVariant(formatted, item.variantId)
    const unitPrice = Number(variant.price ?? formatted.sellingPrice)
    const availableStock = formatted.stockQuantity
    const clampedQty = availableStock > 0 ? Math.min(item.quantity, availableStock) : item.quantity

    validItems.push({
      _id: item._id,
      productId: formatted._id,
      handle: formatted.handle,
      variantId: String(variant.id),
      variantTitle: variant.title || item.variantTitle || 'Default Title',
      qty: clampedQty,
      quantity: clampedQty,
      unitPrice,
      lineTotal: Number((unitPrice * clampedQty).toFixed(2)),
      availableStock,
      product: formatted,
      variant,
    })
  }

  if (changed) {
    cartDoc.items = validItems.map((i) => ({
      product: i.productId,
      variantId: i.variantId,
      variantTitle: i.variantTitle,
      quantity: i.quantity,
    }))
    await cartDoc.save()
  }

  const count = validItems.reduce((sum, i) => sum + i.quantity, 0)
  const subtotal = Number(validItems.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(2))

  return { items: validItems, count, subtotal }
}

/**
 * GET /api/cart
 */
export async function getCart(req, res, next) {
  try {
    const cart = await Cart.findOne({ customer: req.customer._id })
    const data = await buildCartResponse(cart)
    res.json(data)
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/cart
 */
export async function addToCart(req, res, next) {
  try {
    const { productId, handle, variantId, quantity = 1 } = req.body
    const qty = Math.max(1, parseInt(quantity, 10) || 1)

    let product = null
    if (productId && mongoose.Types.ObjectId.isValid(productId)) {
      product = await Product.findById(productId)
    } else if (handle) {
      product = await Product.findOne({ handle: String(handle).toLowerCase() })
    }

    if (!product || product.status !== 'active') {
      return res.status(404).json({ message: 'Product is not available.' })
    }

    if (product.stockQuantity <= 0) {
      return res.status(400).json({ message: `"${product.name}" is currently out of stock.` })
    }

    const variant = resolveVariant(product, variantId)
    if (variant.available === false) {
      return res.status(400).json({ message: 'Selected option is currently sold out.' })
    }

    let cart = await Cart.findOne({ customer: req.customer._id })
    if (!cart) {
      cart = new Cart({ customer: req.customer._id, items: [] })
    }

    const existing = cart.items.find(
      (i) => String(i.product) === String(product._id) && String(i.variantId) === String(variant.id)
    )
    const nextQty = (existing ? existing.quantity : 0) + qty

    if (nextQty > product.stockQuantity) {
      return res.status(400).json({
        message: `Only ${product.stockQuantity} unit(s) of "${product.name}" available in stock.`,
        availableStock: product.stockQuantity,
      })
    }

    if (existing) {
      existing.quantity = nextQty
    } else {
      cart.items.push({
        product: product._id,
        variantId: String(variant.id),
        variantTitle: variant.title || 'Default Title',
        quantity: qty,
      })
    }

    await cart.save()
    const data = await buildCartResponse(cart)
    res.json({ message: 'Added to cart.', ...data })
  } catch (err) {
    next(err)
  }
}

/**
 * PUT /api/cart/:itemId
 */
export async function updateCartItem(req, res, next) {
  try {
    const { itemId } = req.params
    const qty = parseInt(req.body.quantity, 10)

    if (Number.isNaN(qty)) {
      return res.status(400).json({ message: 'Valid quantity is required.' })
    }

    const cart = await Cart.findOne({ customer: req.customer._id })
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' })
    }

    const idx = cart.items.findIndex(
      (i) => String(i._id) === String(itemId) || String(i.variantId) === String(itemId)
    )
    if (idx === -1) {
      return res.status(404).json({ message: 'Cart item not found.' })
    }

    if (qty <= 0) {
      cart.items.splice(idx, 1)
    } else {
      const product = await Product.findById(cart.items[idx].product)
      if (!product || product.status !== 'active') {
        cart.items.splice(idx, 1)
        await cart.save()
        return res.status(400).json({ message: 'Product is no longer available.' })
      }
      if (qty > product.stockQuantity) {
        return res.status(400).json({
          message: `Only ${product.stockQuantity} unit(s) of "${product.name}" available in stock.`,
          availableStock: product.stockQuantity,
        })
      }
      cart.items[idx].quantity = qty
    }

    await cart.save()
    const data = await buildCartResponse(cart)
    res.json(data)
  } catch (err) {
    next(err)
  }
}

/**
 * DELETE /api/cart/:itemId
 */
export async function removeCartItem(req, res, next) {
  try {
    const { itemId } = req.params
    const cart = await Cart.findOne({ customer: req.customer._id })
    if (!cart) {
      return res.json({ items: [], count: 0, subtotal: 0 })
    }

    cart.items = cart.items.filter(
      (i) => String(i._id) !== String(itemId) && String(i.variantId) !== String(itemId)
    )
    await cart.save()

    const data = await buildCartResponse(cart)
    res.json(data)
  } catch (err) {
    next(err)
  }
}

/**
 * DELETE /api/cart
 */
export async function clearCart(req, res, next) {
  try {
    await Cart.findOneAndUpdate({ customer: req.customer._id }, { $set: { items: [] } })
    res.json({ items: [], count: 0, subtotal: 0 })
  } catch (err) {
    next(err)
  }
}
