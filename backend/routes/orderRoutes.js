import { Router } from 'express'
import { createOrder, getMyOrders, getOrderById } from '../controllers/orderController.js'
import { protectCustomer, protectCustomerOrAdmin } from '../middleware/authMiddleware.js'

const router = Router()

router.post('/', protectCustomer, createOrder)
router.get('/my-orders', protectCustomer, getMyOrders)
router.get('/:id', protectCustomerOrAdmin, getOrderById)

export default router
