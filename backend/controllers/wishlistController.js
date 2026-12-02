import mongoose from 'mongoose'
import Wishlist from '../models/Wishlist.js'
import Product from '../models/Product.js'
import { formatProduct } from '../utils/formatProduct.js'

async function buildWishlistResponse(wishlistDoc) {
  if (!wishlistDoc) return { products: [], handles: [] }
  await wishlistDoc.populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug status' },
  })
  const active = (wishlistDoc.products || []).filter((p) => p && p.status === 'active')
  return {
    products: active.map(formatProduct),
    handles: active.map((p) => p.handle),
  }
}

/**
 * GET /api/wishlist
 */
export async function getWishlist(req, res, next) {
  try {
    const wishlist = await Wishlist.findOne({ customer: req.customer._id })
    const data = await buildWishlistResponse(wishlist)
    res.json(data)
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/wishlist
 */
export async function addToWishlist(req, res, next) {
  try {
    const { productId, handle } = req.body
    let product = null
    if (productId && mongoose.Types.ObjectId.isValid(productId)) {
      product = await Product.findById(productId)
    } else if (handle) {
      product = await Product.findOne({ handle: String(handle).toLowerCase() })
    }

    if (!product || product.status !== 'active') {
      return res.status(404).json({ message: 'Product not found.' })
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { customer: req.customer._id },
      { $addToSet: { products: product._id } },
      { new: true, upsert: true }
    )

    const data = await buildWishlistResponse(wishlist)
    res.json({ message: 'Added to wishlist.', ...data })
  } catch (err) {
    next(err)
  }
}

/**
 * DELETE /api/wishlist/:productId
 * Supports ObjectId or product handle.
 */
export async function removeFromWishlist(req, res, next) {
  try {
    const { productId } = req.params
    let targetId = productId

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      const product = await Product.findOne({ handle: decodeURIComponent(productId).toLowerCase() })
      targetId = product ? product._id : null
    }

    const wishlist = targetId
      ? await Wishlist.findOneAndUpdate(
          { customer: req.customer._id },
          { $pull: { products: targetId } },
          { new: true }
        )
      : await Wishlist.findOne({ customer: req.customer._id })

    const data = await buildWishlistResponse(wishlist)
    res.json({ message: 'Removed from wishlist.', ...data })
  } catch (err) {
    next(err)
  }
}
