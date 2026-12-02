import { Router } from 'express'
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from '../controllers/wishlistController.js'
import { protectCustomer } from '../middleware/authMiddleware.js'

const router = Router()

router.use(protectCustomer)
router.get('/', getWishlist)
router.post('/', addToWishlist)
router.delete('/:productId', removeFromWishlist)

export default router
