import mongoose from 'mongoose'
import Category from '../models/Category.js'
import Product from '../models/Product.js'
import { storeUploadedImage } from '../utils/imageUpload.js'
import { cleanSlug } from '../utils/slugify.js'

/**
 * GET /api/categories
 * Public receives active categories; authenticated admin with ?all=true sees all categories.
 */
export async function listCategories(req, res, next) {
  try {
    const isAdmin = Boolean(req.admin)
    const { search = '', status, all } = req.query

    const query = {}
    if (!isAdmin || (!all && !status)) {
      if (!(isAdmin && all === 'true')) {
        query.status = 'active'
      }
    }
    if (isAdmin && status && ['active', 'inactive'].includes(status)) {
      query.status = status
    }
    if (search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      query.$or = [{ name: rx }, { description: rx }]
    }

    const categories = await Category.find(query).sort({ sortOrder: 1, createdAt: -1 }).lean()

    // Attach product counts per category
    const productMatch = isAdmin && all === 'true' ? {} : { status: 'active' }
    const counts = await Product.aggregate([
      { $match: productMatch },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ])
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]))

    const data = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }))

    res.json({ categories: data })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/categories/:id
 * Fetch a category by ObjectId or slug.
 */
export async function getCategory(req, res, next) {
  try {
    const { id } = req.params
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id.toLowerCase() }
    const category = await Category.findOne(query).lean()

    if (!category || (!req.admin && category.status !== 'active')) {
      return res.status(404).json({ message: 'Category not found.' })
    }

    const productCount = await Product.countDocuments({
      category: category._id,
      ...(req.admin ? {} : { status: 'active' }),
    })

    res.json({ category: { ...category, productCount } })
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/categories (Admin only)
 */
export async function createCategory(req, res, next) {
  try {
    const { name, description = '', status = 'active', image = '', showInHomeCategories = true } = req.body
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Category name is required.' })
    }

    const trimmedName = String(name).trim()
    const slug = cleanSlug(req.body.slug || trimmedName)
    if (!slug) {
      return res.status(400).json({ message: 'Valid category name/slug is required.' })
    }

    let imageUrl = String(image || '').trim()
    if (req.file) {
      imageUrl = await storeUploadedImage(req.file, 'brator/categories')
    }

    const category = await Category.create({
      name: trimmedName,
      slug,
      description: String(description).trim(),
      image: imageUrl,
      status: status === 'inactive' ? 'inactive' : 'active',
      showInHomeCategories: showInHomeCategories === 'false' ? false : Boolean(showInHomeCategories),
    })

    res.status(201).json({
      message: 'Category created successfully.',
      category: { ...category.toObject(), productCount: 0 },
    })
  } catch (err) {
    next(err)
  }
}

/**
 * PUT /api/categories/:id (Admin only)
 */
export async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id)
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' })
    }

    const { name, description, status, image, showInHomeCategories } = req.body

    if (name !== undefined && String(name).trim()) {
      category.name = String(name).trim()
      if (!req.body.slug) {
        category.slug = cleanSlug(category.name)
      }
    }
    if (req.body.slug !== undefined && String(req.body.slug).trim()) {
      category.slug = cleanSlug(req.body.slug)
    }
    if (description !== undefined) category.description = String(description).trim()
    if (status !== undefined && ['active', 'inactive'].includes(status)) {
      category.status = status
    }
    if (showInHomeCategories !== undefined) {
      category.showInHomeCategories = showInHomeCategories === 'false' ? false : Boolean(showInHomeCategories)
    }

    if (req.file) {
      category.image = await storeUploadedImage(req.file, 'brator/categories')
    } else if (image !== undefined) {
      category.image = String(image).trim()
    }

    await category.save()

    const productCount = await Product.countDocuments({ category: category._id })
    res.json({
      message: 'Category updated successfully.',
      category: { ...category.toObject(), productCount },
    })
  } catch (err) {
    next(err)
  }
}

/**
 * DELETE /api/categories/:id (Admin only)
 * Safely prevents deletion when products still reference this category,
 * unless a valid reassignTo category ID is supplied.
 */
export async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id)
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' })
    }

    const linkedProductsCount = await Product.countDocuments({ category: category._id })
    const { reassignTo } = req.query

    if (linkedProductsCount > 0) {
      if (reassignTo && mongoose.Types.ObjectId.isValid(reassignTo) && String(reassignTo) !== String(category._id)) {
        const target = await Category.findById(reassignTo)
        if (!target) {
          return res.status(400).json({ message: 'Reassignment target category not found.' })
        }
        await Product.updateMany({ category: category._id }, { $set: { category: target._id } })
      } else {
        return res.status(400).json({
          message: `Cannot delete "${category.name}" because ${linkedProductsCount} product(s) still reference it. Reassign or remove those products first.`,
          linkedProductsCount,
        })
      }
    }

    await category.deleteOne()
    res.json({ message: 'Category deleted successfully.' })
  } catch (err) {
    next(err)
  }
}
