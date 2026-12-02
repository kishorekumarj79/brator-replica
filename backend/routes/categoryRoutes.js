import { Router } from 'express'
import {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js'
import { protectAdmin, optionalAdmin } from '../middleware/authMiddleware.js'
import { uploadImages } from '../middleware/uploadMiddleware.js'

const router = Router()

router.get('/', optionalAdmin, listCategories)
router.get('/:id', optionalAdmin, getCategory)
router.post('/', protectAdmin, uploadImages.single('imageFile'), createCategory)
router.put('/:id', protectAdmin, uploadImages.single('imageFile'), updateCategory)
router.delete('/:id', protectAdmin, deleteCategory)

export default router
