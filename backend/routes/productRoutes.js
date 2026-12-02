import { Router } from 'express'
import {
  listProducts,
  listFeaturedProducts,
  getProductByIdOrHandle,
  uploadProductImages,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js'
import { protectAdmin, optionalAdmin } from '../middleware/authMiddleware.js'
import { uploadImages } from '../middleware/uploadMiddleware.js'

const router = Router()

router.get('/featured', listFeaturedProducts)
router.post('/upload', protectAdmin, uploadImages.array('images', 10), uploadProductImages)

router.get('/', optionalAdmin, listProducts)
router.get('/:id', optionalAdmin, getProductByIdOrHandle)
router.post('/', protectAdmin, uploadImages.array('imageFiles', 10), createProduct)
router.put('/:id', protectAdmin, uploadImages.array('imageFiles', 10), updateProduct)
router.delete('/:id', protectAdmin, deleteProduct)

export default router
