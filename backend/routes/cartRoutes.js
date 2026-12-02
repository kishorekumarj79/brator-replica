import { Router } from 'express'
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../controllers/cartController.js'
import { protectCustomer } from '../middleware/authMiddleware.js'

const router = Router()

router.use(protectCustomer)
router.get('/', getCart)
router.post('/', addToCart)
router.put('/:itemId', updateCartItem)
router.delete('/:itemId', removeCartItem)
router.delete('/', clearCart)

export default router
