import { Router } from 'express'
import { adminLogin, getAdminProfile } from '../controllers/adminAuthController.js'
import {
  getDashboardStats,
  listAdminOrders,
  getAdminOrderDetail,
  updateOrderStatus,
  listAdminCustomers,
  getAdminCustomerDetail,
} from '../controllers/adminController.js'
import { protectAdmin } from '../middleware/authMiddleware.js'

const router = Router()

// Public admin login (no public registration)
router.post('/login', adminLogin)

// Protected admin routes
router.use(protectAdmin)
router.get('/profile', getAdminProfile)
router.get('/dashboard/stats', getDashboardStats)
router.get('/orders', listAdminOrders)
router.get('/orders/:id', getAdminOrderDetail)
router.put('/orders/:id/status', updateOrderStatus)
router.get('/customers', listAdminCustomers)
router.get('/customers/:id', getAdminCustomerDetail)

export default router
