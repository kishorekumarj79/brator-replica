import 'dotenv/config'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createApp } from '../server.js'
import { seedAdmin } from './seedAdmin.js'
import { migrateData } from './migrateData.js'
import Admin from '../models/Admin.js'
import Customer from '../models/Customer.js'
import Product from '../models/Product.js'
import { UPLOADS_DIR } from '../utils/imageUpload.js'

const createdUploadFiles = []

async function req(baseUrl, route, { method = 'GET', token, body, formData } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined && !formData) {
    headers['Content-Type'] = 'application/json'
  }
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: formData || (body !== undefined ? JSON.stringify(body) : undefined),
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

async function run() {
  const mongod = await MongoMemoryServer.create()
  const uri = mongod.getUri()

  process.env.JWT_SECRET = 'test_customer_secret'
  process.env.ADMIN_JWT_SECRET = 'test_admin_secret'
  process.env.ADMIN_SEED_EMAIL = 'admin@bratorparts.com'
  process.env.ADMIN_SEED_PASSWORD = 'TestAdminPassword123!'

  await mongoose.connect(uri)

  const app = createApp()
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s))
  })
  const port = server.address().port
  const baseUrl = `http://127.0.0.1:${port}/api`

  try {
    console.log('1. Testing Admin Seed & Password Hashing...')
    const seedRes = await seedAdmin()
    assert.equal(seedRes.action, 'created')
    const adminDoc = await Admin.findOne({ email: 'admin@bratorparts.com' }).select('+password')
    assert.ok(adminDoc.password.startsWith('$2'), 'Admin password must be bcrypt hashed')

    console.log('2. Testing Data Migration (JSON -> MongoDB)...')
    const mig = await migrateData()
    assert.equal(mig.categoriesUpserted, 17)
    assert.equal(mig.productsUpserted, 21)

    console.log('3. Testing Admin Login & Protected Routes...')
    const badLogin = await req(baseUrl, '/admin/login', {
      method: 'POST',
      body: { email: 'admin@bratorparts.com', password: 'wrong' },
    })
    assert.equal(badLogin.status, 401)

    const adminLoginRes = await req(baseUrl, '/admin/login', {
      method: 'POST',
      body: { email: 'admin@bratorparts.com', password: 'TestAdminPassword123!', rememberMe: true },
    })
    assert.equal(adminLoginRes.status, 200)
    const adminToken = adminLoginRes.data.token
    assert.ok(adminToken)

    const statsRes = await req(baseUrl, '/admin/dashboard/stats', { token: adminToken })
    assert.equal(statsRes.status, 200)
    assert.equal(statsRes.data.stats.totalProducts, 21)
    assert.equal(statsRes.data.stats.totalCategories, 17)

    console.log('4. Testing Category CRUD & Safe Deletion...')
    const catFd = new FormData()
    catFd.append('name', 'Turbochargers')
    catFd.append('description', 'Performance turbo kits')
    catFd.append('status', 'active')
    catFd.append('imageFile', new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47])], { type: 'image/png' }), 'turbo.png')

    const createCatRes = await req(baseUrl, '/categories', { method: 'POST', token: adminToken, formData: catFd })
    assert.equal(createCatRes.status, 201)
    const turboCatId = createCatRes.data.category._id
    if (createCatRes.data.category.image?.startsWith('/uploads/')) {
      createdUploadFiles.push(path.basename(createCatRes.data.category.image))
    }

    const editCatRes = await req(baseUrl, `/categories/${turboCatId}`, {
      method: 'PUT',
      token: adminToken,
      body: { description: 'Updated turbochargers description' },
    })
    assert.equal(editCatRes.status, 200)
    assert.equal(editCatRes.data.category.description, 'Updated turbochargers description')

    console.log('5. Testing Product CRUD, Image Upload & Draft Visibility...')
    const prodFd = new FormData()
    prodFd.append('name', 'Garrett GT2860RS Turbo')
    prodFd.append('category', turboCatId)
    prodFd.append('sellingPrice', '1299.99')
    prodFd.append('originalPrice', '1499.99')
    prodFd.append('brand', 'Garrett')
    prodFd.append('sku', 'GAR-2860')
    prodFd.append('stockQuantity', '5')
    prodFd.append('status', 'draft')
    prodFd.append('featured', 'true')
    prodFd.append('imageFiles', new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47])], { type: 'image/png' }), 'prod.png')

    const createProdRes = await req(baseUrl, '/products', { method: 'POST', token: adminToken, formData: prodFd })
    assert.equal(createProdRes.status, 201)
    const createdProd = createProdRes.data.product
    for (const img of createdProd.images || []) {
      if (img.startsWith('/uploads/')) createdUploadFiles.push(path.basename(img))
    }

    // Draft product must be hidden from public endpoints
    const publicDraftCheck = await req(baseUrl, `/products/${createdProd.handle}`)
    assert.equal(publicDraftCheck.status, 404)

    // Unsafe category delete must be blocked while product references it
    const unsafeCatDel = await req(baseUrl, `/categories/${turboCatId}`, { method: 'DELETE', token: adminToken })
    assert.equal(unsafeCatDel.status, 400)

    // Activate product and verify it appears on public storefront
    const activateRes = await req(baseUrl, `/products/${createdProd._id}`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'active' },
    })
    assert.equal(activateRes.status, 200)

    const publicActiveCheck = await req(baseUrl, `/products/${createdProd.handle}`)
    assert.equal(publicActiveCheck.status, 200)
    assert.equal(publicActiveCheck.data.product.sellingPrice, 1299.99)

    console.log('6. Testing Customer Auth, Cart Stock Validation, Wishlist & Checkout...')
    const regRes = await req(baseUrl, '/auth/register', {
      method: 'POST',
      body: { firstName: 'Alex', lastName: 'Driver', email: 'alex@example.com', password: 'Password123!' },
    })
    assert.equal(regRes.status, 201)
    const customerToken = regRes.data.token
    const custDoc = await Customer.findOne({ email: 'alex@example.com' }).select('+password')
    assert.ok(custDoc.password.startsWith('$2'), 'Customer password must be bcrypt hashed')

    // Security: Customer token must NOT access admin routes
    const forbiddenAdminCall = await req(baseUrl, '/admin/dashboard/stats', { token: customerToken })
    assert.ok([401, 403].includes(forbiddenAdminCall.status))

    // Stock validation on Cart
    const overStockRes = await req(baseUrl, '/cart', {
      method: 'POST',
      token: customerToken,
      body: { productId: createdProd._id, variantId: createdProd.variants[0].id, quantity: 99 },
    })
    assert.equal(overStockRes.status, 400)

    const addCartRes = await req(baseUrl, '/cart', {
      method: 'POST',
      token: customerToken,
      body: { productId: createdProd._id, variantId: createdProd.variants[0].id, quantity: 2 },
    })
    assert.equal(addCartRes.status, 200)
    assert.equal(addCartRes.data.count, 2)
    assert.equal(addCartRes.data.subtotal, 2599.98)

    // Wishlist
    const wishAdd = await req(baseUrl, '/wishlist', {
      method: 'POST',
      token: customerToken,
      body: { handle: createdProd.handle },
    })
    assert.equal(wishAdd.status, 200)
    assert.ok(wishAdd.data.handles.includes(createdProd.handle))

    // Checkout / Order placement
    const orderRes = await req(baseUrl, '/orders', {
      method: 'POST',
      token: customerToken,
      body: {
        customerInfo: { firstName: 'Alex', lastName: 'Driver', email: 'alex@example.com', phone: '555-0100' },
        shippingAddress: { street: '123 Motor Way', city: 'Detroit', state: 'MI', postalCode: '48201', country: 'USA' },
        orderNote: 'Leave at garage',
      },
    })
    assert.equal(orderRes.status, 201)
    const order = orderRes.data.order
    assert.equal(order.totalAmount, 2599.98)
    assert.equal(order.paymentStatus, 'unpaid')
    assert.equal(order.orderStatus, 'pending')

    // Verify stock was decremented in MongoDB (5 - 2 = 3)
    const updatedProd = await Product.findById(createdProd._id)
    assert.equal(updatedProd.stockQuantity, 3)

    // Verify cart was cleared
    const cartAfterOrder = await req(baseUrl, '/cart', { token: customerToken })
    assert.equal(cartAfterOrder.data.count, 0)

    // Customer Order History
    const myOrdersRes = await req(baseUrl, '/orders/my-orders', { token: customerToken })
    assert.equal(myOrdersRes.status, 200)
    assert.equal(myOrdersRes.data.orders.length, 1)

    console.log('7. Testing Admin Order Status & Customer Management...')
    const adminOrdersRes = await req(baseUrl, '/admin/orders', { token: adminToken })
    assert.equal(adminOrdersRes.status, 200)
    assert.equal(adminOrdersRes.data.orders.length, 1)

    const statusUpdateRes = await req(baseUrl, `/admin/orders/${order._id}/status`, {
      method: 'PUT',
      token: adminToken,
      body: { orderStatus: 'confirmed' },
    })
    assert.equal(statusUpdateRes.status, 200)
    assert.equal(statusUpdateRes.data.order.orderStatus, 'confirmed')

    const adminCustomersRes = await req(baseUrl, '/admin/customers', { token: adminToken })
    assert.equal(adminCustomersRes.status, 200)
    assert.equal(adminCustomersRes.data.customers[0].orderCount, 1)
    assert.equal(adminCustomersRes.data.customers[0].totalSpent, 2599.98)

    // Delete test product & test category cleanly
    const delProdRes = await req(baseUrl, `/products/${createdProd._id}`, { method: 'DELETE', token: adminToken })
    assert.equal(delProdRes.status, 200)
    const delCatRes = await req(baseUrl, `/categories/${turboCatId}`, { method: 'DELETE', token: adminToken })
    assert.equal(delCatRes.status, 200)

    console.log('ALL INTEGRATION TESTS PASSED SUCCESSFULLY!')
  } finally {
    for (const file of createdUploadFiles) {
      const target = path.join(UPLOADS_DIR, file)
      if (fs.existsSync(target)) fs.unlinkSync(target)
    }
    server.close()
    await mongoose.disconnect()
    await mongod.stop()
  }
}

run().catch((err) => {
  console.error('INTEGRATION TEST FAILED:', err)
  process.exit(1)
})
