import mongoose from 'mongoose'
import Order from '../models/Order.js'
import OrderItem from '../models/OrderItem.js'
import Cart from '../models/Cart.js'
import Product from '../models/Product.js'

function generateOrderNumber() {
  const now = new Date()
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, '')
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `BRT-${ymd}-${rand}`
}

/**
 * POST /api/orders
 * Validates cart & stock on the backend, calculates totals strictly from DB prices,
 * decrements stock safely, creates Order + OrderItems, and marks order unpaid/pending payment.
 */
export async function createOrder(req, res, next) {
  const decremented = []

  try {
    const { customerInfo = {}, shippingAddress = {}, orderNote = '', items: bodyItems } = req.body

    const requiredCustomer = ['firstName', 'lastName', 'email', 'phone']
    for (const f of requiredCustomer) {
      if (!customerInfo[f] || !String(customerInfo[f]).trim()) {
        return res.status(400).json({ message: `Customer ${f} is required.` })
      }
    }

    const requiredAddress = ['street', 'city', 'state', 'postalCode', 'country']
    for (const f of requiredAddress) {
      if (!shippingAddress[f] || !String(shippingAddress[f]).trim()) {
        return res.status(400).json({ message: `Shipping ${f} is required.` })
      }
    }

    // Load items from DB cart or validated item identifiers from body
    let sourceItems = []
    if (Array.isArray(bodyItems) && bodyItems.length > 0) {
      sourceItems = bodyItems
    } else {
      const cart = await Cart.findOne({ customer: req.customer._id })
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ message: 'Your cart is empty.' })
      }
      sourceItems = cart.items.map((i) => ({
        productId: i.product,
        variantId: i.variantId,
        quantity: i.quantity,
      }))
    }

    // Validate every product & resolve authoritative price from MongoDB
    const preparedItems = []
    for (const reqItem of sourceItems) {
      const qty = Math.max(1, parseInt(reqItem.quantity ?? reqItem.qty, 10) || 0)
      if (qty <= 0) {
        return res.status(400).json({ message: 'Invalid item quantity.' })
      }

      let product = null
      if (reqItem.productId && mongoose.Types.ObjectId.isValid(reqItem.productId)) {
        product = await Product.findById(reqItem.productId)
      } else if (reqItem.handle) {
        product = await Product.findOne({ handle: String(reqItem.handle).toLowerCase() })
      }

      if (!product || product.status !== 'active') {
        return res.status(400).json({ message: 'One or more products in your cart are no longer available.' })
      }

      const variant =
        product.variants?.find((v) => String(v.id) === String(reqItem.variantId)) ||
        product.variants?.[0] || {
          id: `${product._id}-default`,
          title: 'Default Title',
          price: product.sellingPrice,
          available: product.stockQuantity > 0,
          sku: product.sku || '',
        }

      if (variant.available === false || product.stockQuantity < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}.`,
        })
      }

      const unitPrice = Number(variant.price ?? product.sellingPrice)
      preparedItems.push({
        product,
        variantId: String(variant.id),
        variantTitle: variant.title || 'Default Title',
        sku: variant.sku || product.sku || '',
        unitPrice,
        quantity: qty,
        lineTotal: Number((unitPrice * qty).toFixed(2)),
      })
    }

    // Atomically decrement stock for each item (rollback on failure)
    for (const item of preparedItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product._id, stockQuantity: { $gte: item.quantity } },
        { $inc: { stockQuantity: -item.quantity } },
        { new: true }
      )
      if (!updated) {
        throw Object.assign(
          new Error(`Insufficient stock for "${item.product.name}". Please review your cart.`),
          { statusCode: 400 }
        )
      }
      decremented.push({ productId: item.product._id, quantity: item.quantity })
      if (updated.stockQuantity <= 0 && updated.variants?.length) {
        updated.variants = updated.variants.map((v) => ({ ...v.toObject(), available: false }))
        await updated.save()
      }
    }

    const subtotal = Number(preparedItems.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(2))
    const shippingFee = 0
    const taxAmount = 0
    const totalAmount = Number((subtotal + shippingFee + taxAmount).toFixed(2))

    // Ensure unique orderNumber
    let orderNumber = generateOrderNumber()
    while (await Order.exists({ orderNumber })) {
      orderNumber = generateOrderNumber()
    }

    const order = await Order.create({
      orderNumber,
      customer: req.customer._id,
      customerInfo: {
        firstName: String(customerInfo.firstName).trim(),
        lastName: String(customerInfo.lastName).trim(),
        email: String(customerInfo.email).trim().toLowerCase(),
        phone: String(customerInfo.phone).trim(),
      },
      shippingAddress: {
        street: String(shippingAddress.street).trim(),
        city: String(shippingAddress.city).trim(),
        state: String(shippingAddress.state).trim(),
        postalCode: String(shippingAddress.postalCode).trim(),
        country: String(shippingAddress.country).trim(),
      },
      subtotal,
      shippingFee,
      taxAmount,
      totalAmount,
      orderNote: String(orderNote || '').trim(),
      orderStatus: 'pending',
      paymentStatus: 'unpaid',
      paymentMethod: 'Pending Payment (No Gateway Configured)',
    })

    const orderItemDocs = await OrderItem.insertMany(
      preparedItems.map((i) => ({
        order: order._id,
        product: i.product._id,
        productName: i.product.name,
        productHandle: i.product.handle,
        productImage: i.product.images?.[0] || '',
        variantId: i.variantId,
        variantTitle: i.variantTitle,
        sku: i.sku,
        unitPrice: i.unitPrice,
        quantity: i.quantity,
        lineTotal: i.lineTotal,
      }))
    )

    order.items = orderItemDocs.map((d) => d._id)
    await order.save()

    // Clear customer cart after successful order creation
    await Cart.findOneAndUpdate({ customer: req.customer._id }, { $set: { items: [] } })

    const populated = await Order.findById(order._id).populate('items')
    res.status(201).json({
      message: 'Order placed successfully. Payment is marked as Unpaid / Pending.',
      order: populated,
    })
  } catch (err) {
    // Rollback decremented stock if order creation failed mid-flight
    for (const d of decremented) {
      await Product.findByIdAndUpdate(d.productId, { $inc: { stockQuantity: d.quantity } }).catch(() => {})
    }
    next(err)
  }
}

/**
 * GET /api/orders/my-orders
 */
export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ customer: req.customer._id })
      .populate('items')
      .sort({ createdAt: -1 })
    res.json({ orders })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/orders/:id
 */
export async function getOrderById(req, res, next) {
  try {
    const { id } = req.params
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { orderNumber: id }
    const order = await Order.findOne(query).populate('items').populate('customer', 'firstName lastName email phone')

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' })
    }

    if (!req.admin && String(order.customer?._id || order.customer) !== String(req.customer?._id)) {
      return res.status(403).json({ message: 'You are not authorized to view this order.' })
    }

    res.json({ order })
  } catch (err) {
    next(err)
  }
}
