import { Router } from 'express'
import {
  registerCustomer,
  loginCustomer,
  getCustomerProfile,
  updateCustomerProfile,
} from '../controllers/authController.js'
import { protectCustomer } from '../middleware/authMiddleware.js'

const router = Router()

router.post('/register', registerCustomer)
router.post('/login', loginCustomer)
router.get('/profile', protectCustomer, getCustomerProfile)
router.put('/profile', protectCustomer, updateCustomerProfile)

export default router
