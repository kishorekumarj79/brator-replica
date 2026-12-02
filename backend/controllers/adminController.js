import Product from '../models/Product.js'
import Category from '../models/Category.js'
import Order from '../models/Order.js'
import Customer from '../models/Customer.js'
import { formatProduct } from '../utils/formatProduct.js'

/**
 * GET /api/admin/dashboard/stats
 */
export async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalProducts,
      totalCategories,
      totalOrders,
      totalCustomers,
      activeProducts,
      outOfStockProducts,
      recentProductsDocs,
      recentOrders,
      orderAgg,
      statusAgg,
      dailySalesAgg,
    ] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      Order.countDocuments(),
      Customer.countDocuments(),
      Product.countDocuments({ status: 'active' }),
      Product.countDocuments({ stockQuantity: { $lte: 0 } }),
      Product.find().populate('category', 'name slug status').sort({ createdAt: -1 }).limit(5),
      Order.find().populate('items').sort({ createdAt: -1 }).limit(5),
      Order.aggregate([
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: { $cond: [{ $ne: ['$orderStatus', 'cancelled'] }, '$totalAmount', 0] } },
            paidRevenue: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0] } },
            unpaidOrders: { $sum: { $cond: [{ $in: ['$paymentStatus', ['unpaid', 'pending_payment']] }, 1, 0] } },
          },
        },
      ]),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 7 },
      ]),
    ])

    const summary = orderAgg[0] || { totalRevenue: 0, paidRevenue: 0, unpaidOrders: 0 }

    res.json({
      stats: {
        totalProducts,
        totalCategories,
        totalOrders,
        totalCustomers,
        activeProducts,
        outOfStockProducts,
      },
      recentProducts: recentProductsDocs.map(formatProduct),
      recentOrders,
      salesOverview: {
        totalRevenue: Number((summary.totalRevenue || 0).toFixed(2)),
        paidRevenue: Number((summary.paidRevenue || 0).toFixed(2)),
        unpaidOrders: summary.unpaidOrders || 0,
        statusBreakdown: statusAgg,
        dailySales: dailySalesAgg.reverse(),
      },
    })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/admin/orders
 */
export async function listAdminOrders(req, res, next) {
  try {
    const { search = '', status = '', page = 1, limit = 50 } = req.query
    const query = {}

    if (status && ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      query.orderStatus = status
    }

    if (search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      query.$or = [
        { orderNumber: rx },
        { 'customerInfo.email': rx },
        { 'customerInfo.firstName': rx },
        { 'customerInfo.lastName': rx },
      ]
    }

    const pageNum = Math.max(1, Number(page) || 1)
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50))

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('items')
        .populate('customer', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Order.countDocuments(query),
    ])

    res.json({ orders, total, page: pageNum, pages: Math.max(1, Math.ceil(total / limitNum)) })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/admin/orders/:id
 */
export async function getAdminOrderDetail(req, res, next) {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items')
      .populate('customer', 'firstName lastName email phone')
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' })
    }
    res.json({ order })
  } catch (err) {
    next(err)
  }
}

/**
 * PUT /api/admin/orders/:id/status
 */
export async function updateOrderStatus(req, res, next) {
  try {
    const { orderStatus, paymentStatus } = req.body
    const allowedOrderStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
    const allowedPaymentStatuses = ['unpaid', 'pending_payment', 'paid', 'failed', 'refunded']

    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' })
    }

    if (orderStatus) {
      if (!allowedOrderStatuses.includes(orderStatus)) {
        return res.status(400).json({ message: 'Invalid order status.' })
      }
      order.orderStatus = orderStatus
    }

    if (paymentStatus) {
      if (!allowedPaymentStatuses.includes(paymentStatus)) {
        return res.status(400).json({ message: 'Invalid payment status.' })
      }
      order.paymentStatus = paymentStatus
    }

    await order.save()
    const populated = await Order.findById(order._id).populate('items').populate('customer', 'firstName lastName email')
    res.json({ message: 'Order status updated.', order: populated })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/admin/customers
 */
export async function listAdminCustomers(req, res, next) {
  try {
    const { search = '' } = req.query
    const query = {}
    if (search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      query.$or = [{ firstName: rx }, { lastName: rx }, { email: rx }, { phone: rx }]
    }

    const customers = await Customer.find(query).sort({ createdAt: -1 }).lean()

    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: '$customer',
          orderCount: { $sum: 1 },
          totalSpent: { $sum: { $cond: [{ $ne: ['$orderStatus', 'cancelled'] }, '$totalAmount', 0] } },
          lastOrderAt: { $max: '$createdAt' },
        },
      },
    ])
    const statMap = new Map(orderStats.map((s) => [String(s._id), s]))

    const data = customers.map((c) => {
      const st = statMap.get(String(c._id)) || { orderCount: 0, totalSpent: 0, lastOrderAt: null }
      return {
        ...c,
        orderCount: st.orderCount,
        totalSpent: Number((st.totalSpent || 0).toFixed(2)),
        lastOrderAt: st.lastOrderAt,
      }
    })

    res.json({ customers: data })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/admin/customers/:id
 */
export async function getAdminCustomerDetail(req, res, next) {
  try {
    const customer = await Customer.findById(req.params.id).lean()
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found.' })
    }
    const orders = await Order.find({ customer: customer._id }).populate('items').sort({ createdAt: -1 })
    res.json({ customer, orders })
  } catch (err) {
    next(err)
  }
}
