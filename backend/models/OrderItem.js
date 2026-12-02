import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    productHandle: {
      type: String,
      required: true,
    },
    productImage: {
      type: String,
      default: '',
    },
    variantId: {
      type: String,
      default: '',
    },
    variantTitle: {
      type: String,
      default: 'Default Title',
    },
    sku: {
      type: String,
      default: '',
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
)

orderItemSchema.index({ order: 1 })

const OrderItem = mongoose.model('OrderItem', orderItemSchema)
export default OrderItem
