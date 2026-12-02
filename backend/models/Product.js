import mongoose from 'mongoose'

const variantSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, default: 'Default Title' },
    options: { type: [String], default: ['Default Title'] },
    price: { type: Number, required: true, min: 0 },
    compare_at_price: { type: Number, default: null, min: 0 },
    available: { type: Boolean, default: true },
    sku: { type: String, default: '' },
    stockQuantity: { type: Number, default: null, min: 0 },
  },
  { _id: false }
)

const optionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    values: { type: [String], default: [] },
  },
  { _id: false }
)

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    handle: {
      type: String,
      required: [true, 'Product handle is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
    },
    description: {
      type: String,
      default: '',
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    originalPrice: {
      type: Number,
      default: null,
      min: [0, 'Original price cannot be negative'],
    },
    images: {
      type: [String],
      default: [],
    },
    condition: {
      type: String,
      enum: ['New', 'Refurbished', 'Used', 'OEM', 'Aftermarket'],
      default: 'New',
    },
    brand: {
      type: String,
      trim: true,
      default: 'Brator',
    },
    sku: {
      type: String,
      trim: true,
      default: '',
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock quantity cannot be negative'],
      default: 0,
    },
    status: {
      type: String,
      enum: ['active', 'draft'],
      default: 'active',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    // Storefront compatibility fields preserved from Brator catalog
    collections: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    options: {
      type: [optionSchema],
      default: [{ name: 'Title', values: ['Default Title'] }],
    },
    variants: {
      type: [variantSchema],
      default: [],
    },
    spec: {
      type: [[String]],
      default: [],
    },
    swatches: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    reviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    vehicleFilters: {
      year: { type: [String], default: [] },
      make: { type: [String], default: [] },
      model: { type: [String], default: [] },
      subModel: { type: [String], default: [] },
      engine: { type: [String], default: [] },
      country: { type: [String], default: [] },
      height: { type: [String], default: [] },
      width: { type: [String], default: [] },
    },
    originalCreatedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

productSchema.index({ category: 1, status: 1 })
productSchema.index({ status: 1, featured: 1 })
productSchema.index({ collections: 1 })
productSchema.index({ sellingPrice: 1 })
productSchema.index({ name: 'text', brand: 'text', sku: 'text', tags: 'text' })

const Product = mongoose.model('Product', productSchema)
export default Product
