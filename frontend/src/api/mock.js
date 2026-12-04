// Frontend-only "backend": answers every /api call inside the browser.
// Catalog listings come from src/data/*.json; anything the admin or customers change
// (categories, products, accounts, carts, wishlists, orders) is kept temporarily in
// localStorage under DB_KEY. Set VITE_USE_BACKEND=true to use the real Express API instead.
import { AxiosError } from 'axios'
import productsJson from '../data/products.json'
import collectionsJson from '../data/collections.json'
import filtersJson from '../data/filters.json'
import site from '../data/site.json'

export const USE_MOCK = import.meta.env.VITE_USE_BACKEND !== 'true'
export const DB_KEY = 'brator-db'

// Dummy logins for the frontend-only mode
export const DEMO_ADMIN = { email: 'admin@brator.test', password: 'Admin@123', name: 'Demo Admin' }
export const DEMO_CUSTOMER = { email: 'customer@brator.test', password: 'Customer@123', firstName: 'Demo', lastName: 'Customer' }

const ADMIN = { _id: 'admin-1', name: DEMO_ADMIN.name, email: DEMO_ADMIN.email, role: 'superadmin', createdAt: '2026-01-01T00:00:00.000Z' }
const SEED_CUSTOMER = {
  _id: 'cust-demo', firstName: DEMO_CUSTOMER.firstName, lastName: DEMO_CUSTOMER.lastName, email: DEMO_CUSTOMER.email,
  password: DEMO_CUSTOMER.password, phone: '', defaultAddress: {}, role: 'customer', isActive: true, createdAt: '2026-01-01T00:00:00.000Z',
}

// ---------- helpers ----------
const newId = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
const now = () => new Date().toISOString()
const round = (n) => Number(Number(n).toFixed(2))
const fail = (status, message, extra = {}) => { throw Object.assign(new Error(message), { status, extra }) }
const rx = (s) => new RegExp(String(s).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
const cleanSlug = (t = '') => String(t).toLowerCase().trim().replace(/['"`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const slugify = (t = '') => String(t).toLowerCase().trim().replace(/['"`]/g, '').replace(/[^a-z0-9®™]+/g, '-').replace(/^-+|-+$/g, '')
const json = (v, fb) => { if (v === undefined || v === null || v === '') return fb; if (typeof v !== 'string') return v; try { return JSON.parse(v) } catch { return fb } }
const bool = (v) => v === true || v === 'true'

// ---------- seed (same mapping as backend/scripts/migrateData.js) ----------
const FEATURED = new Set(['z23-evolution', 'sport-performance-m58s', 'sport-performance', 'z23-evolution-sport', 'amalie-oil®-premium-heavy-duty-dot-3-brake-fluid', 'ansa®-exhaust-kit-efficient-replacement-exhaust', 'double-drilled-and-slotted-brake-rotors', 'evolution-drilled-and-slotted-brake-rotors', 'pyle®-rear-view-mirror-like-camera', 'pce®-rear-disc-brake-conversion-kit'])
const FILTER_KEY = { Year: 'year', Make: 'make', Model: 'model', 'Sub Model': 'subModel', Engine: 'engine', country: 'country', Height: 'height', width: 'width' }
const SEED_DATE = '2026-01-01T00:00:00.000Z'

let seedCache = null
function seed() {
  if (seedCache) return seedCache
  const colBySlug = new Map(collectionsJson.map((c) => [c.handle.toLowerCase(), c]))
  const cats = []
  const seen = new Set()
  const addCat = (name, image, home, order) => {
    const slug = cleanSlug(name)
    const col = colBySlug.get(slug)
    cats.push({ _id: `cat-${slug}`, name, slug, description: col?.description || `Browse ${name} automotive parts & accessories.`, image: image || col?.image || '', status: 'active', showInHomeCategories: home, sortOrder: order, createdAt: SEED_DATE, updatedAt: SEED_DATE })
  }
  site.categories.forEach((c, i) => { seen.add(c.name.trim().toLowerCase()); addCat(c.name.trim(), c.image, true, i + 1) })
  for (const p of productsJson) {
    const t = (p.type || 'Auto Parts').trim()
    if (!seen.has(t.toLowerCase())) { seen.add(t.toLowerCase()); addCat(t, p.images?.[0], false, cats.length + 1) }
  }
  const catByName = new Map(cats.map((c) => [c.name.toLowerCase(), c]))

  const vf = new Map()
  for (const g of filtersJson) {
    const key = FILTER_KEY[g.title]
    if (!key) continue
    for (const v of g.values || []) for (const h of v.products || []) {
      const e = vf.get(h) || {}
      e[key] = e[key] || []
      if (!e[key].includes(v.value)) e[key].push(v.value)
      vf.set(h, e)
    }
  }

  const prods = productsJson.map((p) => {
    const cat = catByName.get((p.type || 'Auto Parts').trim().toLowerCase()) || cats[0]
    const pv = p.variants?.find((v) => v.available) || p.variants?.[0] || {}
    const stock = typeof p.avail === 'number' ? p.avail : p.variants?.some((v) => v.available) ? 25 : 0
    const created = p.created_at || SEED_DATE
    return {
      _id: `prod-${p.handle}`, name: p.title, handle: p.handle.toLowerCase(), category: cat._id, description: p.body_html || '',
      sellingPrice: Number(pv.price ?? 0), originalPrice: pv.compare_at_price ? Number(pv.compare_at_price) : null,
      images: p.images || [], condition: 'New', brand: p.vendor || 'Brator',
      sku: (p.variants?.find((v) => v.sku)?.sku || pv.sku || '').trim(), stockQuantity: stock, status: 'active',
      featured: FEATURED.has(p.handle), collections: (p.collections || []).map((c) => c.toLowerCase()), tags: p.tags || [],
      options: p.options || [{ name: 'Title', values: ['Default Title'] }],
      variants: (p.variants || []).map((v) => ({ id: String(v.id), title: v.title || 'Default Title', options: v.options || ['Default Title'], price: Number(v.price ?? 0), compare_at_price: v.compare_at_price ? Number(v.compare_at_price) : null, available: stock > 0 ? Boolean(v.available) : false, sku: v.sku || '', stockQuantity: stock })),
      spec: p.spec || [], swatches: p.swatches || {}, reviews: p.reviews ?? 0, rating: p.rating ?? 0,
      vehicleFilters: vf.get(p.handle) || {}, originalCreatedAt: created, createdAt: created, updatedAt: created,
    }
  })
  seedCache = { cats, prods }
  return seedCache
}

// ---------- local DB: JSON seed + localStorage overlay ----------
const emptyDb = () => ({ cats: {}, prods: {}, customers: [], orders: [], carts: {}, wish: {} })
function readDb() {
  try { return { ...emptyDb(), ...(JSON.parse(localStorage.getItem(DB_KEY)) || {}) } } catch { return emptyDb() }
}
function writeDb(db) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)) } catch { fail(507, 'Browser storage is full. Use smaller images or clear the demo data.') }
}
const merge = (base, overlay) => {
  const out = base.filter((x) => !(x._id in overlay)).concat(base.filter((x) => overlay[x._id]).map((x) => overlay[x._id]))
  for (const [id, v] of Object.entries(overlay)) if (v && !base.some((x) => x._id === id)) out.push(v)
  return out
}
const allCats = (db) => merge(seed().cats, db.cats)
const allProds = (db) => merge(seed().prods, db.prods)
const allCustomers = (db) => [SEED_CUSTOMER, ...db.customers.filter((c) => c._id !== SEED_CUSTOMER._id)].map((c) => ({ ...c, ...(db.customerPatch?.[c._id] || {}) }))
function saveCustomer(db, c) {
  if (c._id === SEED_CUSTOMER._id) { db.customerPatch = { ...(db.customerPatch || {}), [c._id]: c }; return }
  db.customers = db.customers.map((x) => (x._id === c._id ? c : x))
}

// ---------- formatting (backend/utils/formatProduct.js) ----------
function formatProduct(p, cats) {
  const c = cats.find((x) => x._id === p.category) || null
  const variants = p.variants?.length ? p.variants : [{ id: `${p._id}-default`, title: 'Default Title', options: ['Default Title'], price: p.sellingPrice, compare_at_price: p.originalPrice || null, available: (p.stockQuantity ?? 0) > 0, sku: p.sku || '', stockQuantity: p.stockQuantity ?? 0 }]
  const stock = p.stockQuantity ?? 0
  return {
    _id: p._id, name: p.name, title: p.name, handle: p.handle,
    category: c ? { _id: c._id, name: c.name, slug: c.slug, status: c.status } : p.category,
    categoryId: c?._id || p.category, categorySlug: c?.slug || '', type: c?.name || p.type || '',
    description: p.description || '', body_html: p.description || '', sellingPrice: p.sellingPrice, originalPrice: p.originalPrice ?? null,
    images: p.images || [], condition: p.condition || 'New', brand: p.brand || 'Brator', vendor: p.brand || 'Brator',
    sku: p.sku || variants[0]?.sku || '', stockQuantity: stock, avail: stock,
    stock: variants.some((v) => v.available) && stock > 0 ? 'In Stock' : 'Stock Out', status: p.status || 'active',
    featured: Boolean(p.featured), collections: p.collections || [], tags: p.tags || [], tagsText: (p.tags || []).join(', '),
    options: p.options?.length ? p.options : [{ name: 'Title', values: ['Default Title'] }], variants,
    spec: p.spec?.length ? p.spec : [['Brand', p.brand || 'Brator'], ['Condition', p.condition || 'New'], ['SKU', p.sku || 'N/A']],
    swatches: p.swatches || {}, reviews: p.reviews ?? 0, rating: p.rating ?? 0, vehicleFilters: p.vehicleFilters || {},
    created_at: p.originalCreatedAt || p.createdAt, createdAt: p.createdAt, updatedAt: p.updatedAt,
  }
}
const visible = (p, cats) => p.status === 'active' && (cats.find((c) => c._id === p.category)?.status ?? 'active') === 'active'
const publicCustomer = ({ password: _pw, ...c }) => c

function syncVariants(list, { sellingPrice, originalPrice, sku, stockQuantity }) {
  if (Array.isArray(list) && list.length) {
    return list.map((v, i) => ({
      id: String(v.id || `${Date.now()}-${i}`), title: v.title || 'Default Title',
      options: Array.isArray(v.options) && v.options.length ? v.options : [v.title || 'Default Title'],
      price: Number(v.price ?? sellingPrice),
      compare_at_price: v.compare_at_price !== undefined && v.compare_at_price !== null && v.compare_at_price !== '' ? Number(v.compare_at_price) : originalPrice ?? null,
      available: stockQuantity > 0 ? (v.available !== undefined ? Boolean(v.available) : true) : false,
      sku: v.sku !== undefined ? String(v.sku) : i === 0 ? String(sku || '') : '',
      stockQuantity: v.stockQuantity !== undefined ? Number(v.stockQuantity) : stockQuantity,
    }))
  }
  return [{ id: String(Date.now()), title: 'Default Title', options: ['Default Title'], price: Number(sellingPrice), compare_at_price: originalPrice ?? null, available: Number(stockQuantity) > 0, sku: String(sku || ''), stockQuantity: Number(stockQuantity) }]
}

// ---------- auth ----------
function who(config) {
  const h = config.headers?.get ? config.headers.get('Authorization') : config.headers?.Authorization
  const token = String(h || '').replace(/^Bearer\s+/, '')
  const [kind, id] = token.split(':')
  return { kind, id }
}
const isAdmin = (config) => { const t = who(config); return t.kind === 'mock-admin' && t.id === ADMIN._id }
function requireAdmin(config) { if (!isAdmin(config)) fail(401, 'Admin authentication required.') }
function requireCustomer(config, db) {
  const t = who(config)
  const c = t.kind === 'mock-customer' && allCustomers(db).find((x) => x._id === t.id)
  if (!c || !c.isActive) fail(401, 'Authentication required. Please log in.')
  return c
}

// ---------- cart / wishlist ----------
function cartResponse(db, custId) {
  const cats = allCats(db)
  const prods = allProds(db)
  const items = []
  for (const it of db.carts[custId] || []) {
    const raw = prods.find((p) => p._id === it.productId)
    if (!raw || !visible(raw, cats)) continue
    const product = formatProduct(raw, cats)
    const variant = product.variants.find((v) => String(v.id) === String(it.variantId)) || product.variants.find((v) => v.available) || product.variants[0]
    const unitPrice = Number(variant.price ?? product.sellingPrice)
    const qty = product.stockQuantity > 0 ? Math.min(it.quantity, product.stockQuantity) : it.quantity
    items.push({ _id: it._id, productId: product._id, handle: product.handle, variantId: String(variant.id), variantTitle: variant.title || 'Default Title', qty, quantity: qty, unitPrice, lineTotal: round(unitPrice * qty), availableStock: product.stockQuantity, product, variant })
  }
  return { items, count: items.reduce((n, i) => n + i.quantity, 0), subtotal: round(items.reduce((n, i) => n + i.lineTotal, 0)) }
}
function wishResponse(db, custId) {
  const cats = allCats(db)
  const prods = allProds(db)
  const list = (db.wish[custId] || []).map((h) => prods.find((p) => p.handle === h)).filter((p) => p && visible(p, cats))
  return { products: list.map((p) => formatProduct(p, cats)), handles: list.map((p) => p.handle) }
}
const findProduct = (db, idOrHandle) => {
  const key = decodeURIComponent(String(idOrHandle || '')).toLowerCase()
  return allProds(db).find((p) => p._id === idOrHandle || p.handle === key)
}

// ---------- orders ----------
function orderView(db, o) {
  const c = allCustomers(db).find((x) => x._id === o.customer)
  return { ...o, customer: c ? { _id: c._id, firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone } : o.customer }
}

// ---------- request body ----------
const fileToDataUrl = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f) })
async function readBody(config) {
  const d = config.data
  if (typeof FormData !== 'undefined' && d instanceof FormData) {
    const body = {}
    const files = {}
    for (const [k, v] of d.entries()) {
      if (typeof File !== 'undefined' && v instanceof File) (files[k] = files[k] || []).push(await fileToDataUrl(v))
      else body[k] = v
    }
    return { body, files }
  }
  return { body: json(d, {}) || {}, files: {} }
}

// ---------- routes ----------
async function handle(method, path, query, config) {
  const db = readDb()
  const { body, files } = await readBody(config)
  const seg = path.split('/').filter(Boolean)
  const R = (data, status = 200) => ({ status, data })

  if (path === '/health') return R({ status: 'ok', service: 'brator-mock' })

  // ----- customer auth -----
  if (seg[0] === 'auth') {
    if (method === 'post' && seg[1] === 'register') {
      const email = String(body.email || '').trim().toLowerCase()
      if (!email || !body.password) fail(400, 'Email and password are required.')
      if (String(body.password).length < 6) fail(400, 'Password must be at least 6 characters.')
      if (allCustomers(db).some((c) => c.email === email)) fail(409, 'An account with this email already exists.')
      const c = { _id: newId('cust'), firstName: String(body.firstName || '').trim(), lastName: String(body.lastName || '').trim(), email, password: String(body.password), phone: String(body.phone || '').trim(), defaultAddress: {}, role: 'customer', isActive: true, createdAt: now() }
      db.customers.push(c)
      writeDb(db)
      return R({ token: `mock-customer:${c._id}`, customer: publicCustomer(c) }, 201)
    }
    if (method === 'post' && seg[1] === 'login') {
      const email = String(body.email || '').trim().toLowerCase()
      const c = allCustomers(db).find((x) => x.email === email)
      if (!c || c.password !== String(body.password || '')) fail(401, 'Invalid email or password.')
      if (!c.isActive) fail(403, 'Your account has been disabled. Please contact support.')
      return R({ token: `mock-customer:${c._id}`, customer: publicCustomer(c) })
    }
    if (seg[1] === 'profile') {
      const c = requireCustomer(config, db)
      if (method === 'get') return R({ customer: publicCustomer(c) })
      const next = { ...c }
      for (const k of ['firstName', 'lastName', 'phone']) if (body[k] !== undefined) next[k] = String(body[k]).trim()
      if (body.defaultAddress && typeof body.defaultAddress === 'object') next.defaultAddress = { ...c.defaultAddress, ...body.defaultAddress }
      if (body.newPassword) {
        if (String(body.newPassword).length < 6) fail(400, 'New password must be at least 6 characters.')
        if (String(body.currentPassword || '') !== c.password) fail(400, 'Current password is incorrect.')
        next.password = String(body.newPassword)
      }
      saveCustomer(db, next)
      writeDb(db)
      return R({ message: 'Profile updated successfully.', customer: publicCustomer(next) })
    }
  }

  // ----- admin -----
  if (seg[0] === 'admin') {
    if (method === 'post' && seg[1] === 'login') {
      if (String(body.email || '').trim().toLowerCase() !== DEMO_ADMIN.email || String(body.password || '') !== DEMO_ADMIN.password) fail(401, 'Invalid admin email or password.')
      return R({ token: `mock-admin:${ADMIN._id}`, admin: { ...ADMIN, lastLogin: now() } })
    }
    requireAdmin(config)
    if (seg[1] === 'profile') return R({ admin: ADMIN })
    if (seg[1] === 'dashboard') {
      const cats = allCats(db)
      const prods = allProds(db)
      const live = db.orders.filter((o) => o.orderStatus !== 'cancelled')
      const byStatus = {}
      for (const o of db.orders) { const s = (byStatus[o.orderStatus] ||= { _id: o.orderStatus, count: 0, amount: 0 }); s.count++; s.amount += o.totalAmount }
      const byDay = {}
      for (const o of live) { const d = o.createdAt.slice(0, 10); const s = (byDay[d] ||= { _id: d, revenue: 0, orders: 0 }); s.revenue += o.totalAmount; s.orders++ }
      return R({
        stats: { totalProducts: prods.length, totalCategories: cats.length, totalOrders: db.orders.length, totalCustomers: allCustomers(db).length, activeProducts: prods.filter((p) => p.status === 'active').length, outOfStockProducts: prods.filter((p) => (p.stockQuantity ?? 0) <= 0).length },
        recentProducts: [...prods].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 5).map((p) => formatProduct(p, cats)),
        recentOrders: [...db.orders].reverse().slice(0, 5).map((o) => orderView(db, o)),
        salesOverview: {
          totalRevenue: round(live.reduce((n, o) => n + o.totalAmount, 0)),
          paidRevenue: round(db.orders.filter((o) => o.paymentStatus === 'paid').reduce((n, o) => n + o.totalAmount, 0)),
          unpaidOrders: db.orders.filter((o) => ['unpaid', 'pending_payment'].includes(o.paymentStatus)).length,
          statusBreakdown: Object.values(byStatus),
          dailySales: Object.values(byDay).sort((a, b) => a._id.localeCompare(b._id)).slice(-7),
        },
      })
    }
    if (seg[1] === 'orders') {
      if (seg[2] && seg[3] === 'status' && method === 'put') {
        const o = db.orders.find((x) => x._id === seg[2]) || fail(404, 'Order not found.')
        if (body.orderStatus) { if (!['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(body.orderStatus)) fail(400, 'Invalid order status.'); o.orderStatus = body.orderStatus }
        if (body.paymentStatus) { if (!['unpaid', 'pending_payment', 'paid', 'failed', 'refunded'].includes(body.paymentStatus)) fail(400, 'Invalid payment status.'); o.paymentStatus = body.paymentStatus }
        o.updatedAt = now()
        writeDb(db)
        return R({ message: 'Order status updated.', order: orderView(db, o) })
      }
      if (seg[2]) return R({ order: orderView(db, db.orders.find((x) => x._id === seg[2]) || fail(404, 'Order not found.')) })
      let list = [...db.orders].reverse()
      if (query.status) list = list.filter((o) => o.orderStatus === query.status)
      if (String(query.search || '').trim()) { const r = rx(query.search); list = list.filter((o) => r.test(o.orderNumber) || r.test(o.customerInfo.email) || r.test(o.customerInfo.firstName) || r.test(o.customerInfo.lastName)) }
      return R({ orders: list.map((o) => orderView(db, o)), total: list.length, page: 1, pages: 1 })
    }
    if (seg[1] === 'customers') {
      const stats = (id) => {
        const mine = db.orders.filter((o) => o.customer === id)
        return { orderCount: mine.length, totalSpent: round(mine.filter((o) => o.orderStatus !== 'cancelled').reduce((n, o) => n + o.totalAmount, 0)), lastOrderAt: mine.at(-1)?.createdAt || null }
      }
      if (seg[2]) {
        const c = allCustomers(db).find((x) => x._id === seg[2]) || fail(404, 'Customer not found.')
        return R({ customer: publicCustomer(c), orders: db.orders.filter((o) => o.customer === c._id).reverse() })
      }
      let list = allCustomers(db)
      if (String(query.search || '').trim()) { const r = rx(query.search); list = list.filter((c) => r.test(c.firstName) || r.test(c.lastName) || r.test(c.email) || r.test(c.phone)) }
      return R({ customers: list.map((c) => ({ ...publicCustomer(c), ...stats(c._id) })) })
    }
  }

  // ----- categories -----
  if (seg[0] === 'categories') {
    const cats = allCats(db)
    const prods = allProds(db)
    const admin = isAdmin(config)
    const count = (id, all) => prods.filter((p) => p.category === id && (all || p.status === 'active')).length
    if (method === 'get' && !seg[1]) {
      let list = cats
      if (admin && ['active', 'inactive'].includes(query.status)) list = list.filter((c) => c.status === query.status)
      else if (!(admin && query.all === 'true')) list = list.filter((c) => c.status === 'active')
      if (String(query.search || '').trim()) { const r = rx(query.search); list = list.filter((c) => r.test(c.name) || r.test(c.description)) }
      list = [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || String(b.createdAt).localeCompare(String(a.createdAt)))
      return R({ categories: list.map((c) => ({ ...c, productCount: count(c._id, admin && query.all === 'true') })) })
    }
    if (method === 'get') {
      const c = cats.find((x) => x._id === seg[1] || x.slug === seg[1].toLowerCase())
      if (!c || (!admin && c.status !== 'active')) fail(404, 'Category not found.')
      return R({ category: { ...c, productCount: count(c._id, admin) } })
    }
    requireAdmin(config)
    if (method === 'post') {
      const name = String(body.name || '').trim() || fail(400, 'Category name is required.')
      const slug = cleanSlug(body.slug || name) || fail(400, 'Valid category name/slug is required.')
      if (cats.some((c) => c.slug === slug || c.name.toLowerCase() === name.toLowerCase())) fail(409, 'A record with this name already exists.')
      const c = { _id: newId('cat'), name, slug, description: String(body.description || '').trim(), image: files.imageFile?.[0] || String(body.image || '').trim(), status: body.status === 'inactive' ? 'inactive' : 'active', showInHomeCategories: body.showInHomeCategories === undefined ? true : bool(body.showInHomeCategories) || body.showInHomeCategories === true, sortOrder: cats.length + 1, createdAt: now(), updatedAt: now() }
      db.cats[c._id] = c
      writeDb(db)
      return R({ message: 'Category created successfully.', category: { ...c, productCount: 0 } }, 201)
    }
    const c = cats.find((x) => x._id === seg[1]) || fail(404, 'Category not found.')
    if (method === 'put') {
      const next = { ...c, updatedAt: now() }
      if (body.name !== undefined && String(body.name).trim()) { next.name = String(body.name).trim(); if (!body.slug) next.slug = cleanSlug(next.name) }
      if (body.slug !== undefined && String(body.slug).trim()) next.slug = cleanSlug(body.slug)
      if (body.description !== undefined) next.description = String(body.description).trim()
      if (['active', 'inactive'].includes(body.status)) next.status = body.status
      if (body.showInHomeCategories !== undefined) next.showInHomeCategories = bool(body.showInHomeCategories)
      if (files.imageFile?.[0]) next.image = files.imageFile[0]
      else if (body.image !== undefined) next.image = String(body.image).trim()
      db.cats[c._id] = next
      writeDb(db)
      return R({ message: 'Category updated successfully.', category: { ...next, productCount: count(c._id, true) } })
    }
    if (method === 'delete') {
      const linked = prods.filter((p) => p.category === c._id)
      if (linked.length) {
        const target = query.reassignTo && query.reassignTo !== c._id && cats.find((x) => x._id === query.reassignTo)
        if (!target) fail(400, `Cannot delete "${c.name}" because ${linked.length} product(s) still reference it. Reassign or remove those products first.`, { linkedProductsCount: linked.length })
        for (const p of linked) db.prods[p._id] = { ...p, category: target._id, updatedAt: now() }
      }
      db.cats[c._id] = null
      writeDb(db)
      return R({ message: 'Category deleted successfully.' })
    }
  }

  // ----- products -----
  if (seg[0] === 'products') {
    const cats = allCats(db)
    const prods = allProds(db)
    const admin = isAdmin(config)
    if (method === 'get' && seg[1] === 'featured') {
      return R({ products: prods.filter((p) => p.featured && visible(p, cats)).slice(0, 24).map((p) => formatProduct(p, cats)) })
    }
    if (method === 'get' && !seg[1]) {
      let list = admin ? prods : prods.filter((p) => visible(p, cats))
      if (admin && ['active', 'draft'].includes(query.status)) list = list.filter((p) => p.status === query.status)
      const catParam = query.category || query.categoryName
      if (catParam && catParam !== 'all') {
        const c = cats.find((x) => x._id === catParam || x.slug === String(catParam).toLowerCase() || x.name.toLowerCase() === String(catParam).trim().toLowerCase())
        if (!c) return R({ products: [], total: 0, page: 1, pages: 1 })
        list = list.filter((p) => p.category === c._id)
      }
      if (query.collection && query.collection !== 'all') list = list.filter((p) => p.collections.includes(String(query.collection).toLowerCase()))
      if (query.featured === 'true') list = list.filter((p) => p.featured)
      if (query.availability === 'in-stock') list = list.filter((p) => p.stockQuantity > 0)
      if (query.availability === 'out-of-stock') list = list.filter((p) => p.stockQuantity <= 0)
      if (query.minPrice !== undefined && query.minPrice !== '') list = list.filter((p) => p.sellingPrice >= Number(query.minPrice))
      if (query.maxPrice !== undefined && query.maxPrice !== '') list = list.filter((p) => p.sellingPrice <= Number(query.maxPrice))
      const term = String(query.search || query.q || '').trim()
      if (term) for (const w of term.split(/\s+/)) { const r = rx(w); list = list.filter((p) => [p.name, p.brand, p.sku, p.handle, p.description, ...p.tags].some((x) => r.test(x || ''))) }
      const by = (k, dir) => (a, b) => (a[k] > b[k] ? dir : a[k] < b[k] ? -dir : 0)
      const sorts = { 'price-ascending': by('sellingPrice', 1), 'price-descending': by('sellingPrice', -1), 'created-ascending': by('createdAt', 1), 'title-ascending': by('name', 1), 'title-descending': by('name', -1), manual: (a, b) => b.featured - a.featured || by('createdAt', -1)(a, b), relevance: (a, b) => b.featured - a.featured || by('createdAt', -1)(a, b), 'best-selling': (a, b) => b.reviews - a.reviews || by('createdAt', -1)(a, b) }
      list = [...list].sort(sorts[query.sort] || by('createdAt', -1))
      const limit = Math.min(200, Math.max(1, Number(query.limit) || 100))
      const page = Math.max(1, Number(query.page) || 1)
      return R({ products: list.slice((page - 1) * limit, page * limit).map((p) => formatProduct(p, cats)), total: list.length, page, pages: Math.max(1, Math.ceil(list.length / limit)) })
    }
    if (method === 'get') {
      const p = findProduct(db, seg[1])
      if (!p || (!admin && !visible(p, cats))) fail(404, 'Product not found.')
      return R({ product: formatProduct(p, cats) })
    }
    requireAdmin(config)
    if (method === 'post' && seg[1] === 'upload') {
      if (!files.images?.length) fail(400, 'Please select at least one image to upload.')
      return R({ urls: files.images }, 201)
    }
    if (method === 'post') {
      const name = String(body.name || '').trim() || fail(400, 'Product name is required.')
      const cat = cats.find((c) => c._id === body.category) || fail(400, 'A valid category is required.')
      if (body.sellingPrice === undefined || body.sellingPrice === '' || Number(body.sellingPrice) < 0) fail(400, 'A valid non-negative selling price is required.')
      let handle = slugify(body.handle || name) || fail(400, 'Product handle could not be generated.')
      if (prods.some((p) => p.handle === handle)) { if (body.handle) fail(409, 'A product with this handle already exists.'); handle = `${handle}-${Date.now().toString().slice(-4)}` }
      const price = Number(body.sellingPrice)
      const original = body.originalPrice !== undefined && body.originalPrice !== null && body.originalPrice !== '' ? Number(body.originalPrice) : null
      const qty = Math.max(0, Number(body.stockQuantity) || 0)
      const imgs = (json(body.images, []) || []).map((x) => String(x).trim()).filter(Boolean).concat(files.imageFiles || [])
      const p = {
        _id: newId('prod'), name, handle, category: cat._id, description: String(body.description || ''), sellingPrice: price, originalPrice: original,
        images: imgs, condition: body.condition || 'New', brand: String(body.brand || 'Brator').trim(), sku: String(body.sku || '').trim(), stockQuantity: qty,
        status: body.status === 'draft' ? 'draft' : 'active', featured: bool(body.featured), collections: json(body.collections, []) || [], tags: json(body.tags, []) || [],
        options: json(body.options, null) || [{ name: 'Title', values: ['Default Title'] }],
        variants: syncVariants(json(body.variants, null), { sellingPrice: price, originalPrice: original, sku: body.sku, stockQuantity: qty }),
        spec: json(body.spec, []) || [], swatches: {}, reviews: 0, rating: 0, vehicleFilters: {}, originalCreatedAt: null, createdAt: now(), updatedAt: now(),
      }
      db.prods[p._id] = p
      writeDb(db)
      return R({ message: 'Product created successfully.', product: formatProduct(p, cats) }, 201)
    }
    const p0 = prods.find((p) => p._id === seg[1]) || fail(404, 'Product not found.')
    if (method === 'delete') {
      db.prods[p0._id] = null
      writeDb(db)
      return R({ message: 'Product deleted successfully.' })
    }
    if (method === 'put') {
      const p = { ...p0, updatedAt: now() }
      if (body.name !== undefined && String(body.name).trim()) p.name = String(body.name).trim()
      if (body.handle !== undefined && String(body.handle).trim()) p.handle = slugify(body.handle)
      if (body.category !== undefined) p.category = (cats.find((c) => c._id === body.category) || fail(404, 'Selected category does not exist.'))._id
      if (body.description !== undefined) p.description = String(body.description)
      if (body.sellingPrice !== undefined && body.sellingPrice !== '') p.sellingPrice = Number(body.sellingPrice)
      if (body.originalPrice !== undefined) p.originalPrice = body.originalPrice === '' || body.originalPrice === null ? null : Number(body.originalPrice)
      if (body.condition !== undefined) p.condition = body.condition
      if (body.brand !== undefined) p.brand = String(body.brand).trim()
      if (body.sku !== undefined) p.sku = String(body.sku).trim()
      if (body.stockQuantity !== undefined && body.stockQuantity !== '') p.stockQuantity = Math.max(0, Number(body.stockQuantity) || 0)
      if (['active', 'draft'].includes(body.status)) p.status = body.status
      if (body.featured !== undefined) p.featured = bool(body.featured)
      if (body.images !== undefined || files.imageFiles?.length) p.images = (json(body.images, p.images) || []).map((x) => String(x).trim()).filter(Boolean).concat(files.imageFiles || [])
      for (const k of ['collections', 'tags', 'spec']) if (body[k] !== undefined) { const v = json(body[k], p[k]); if (Array.isArray(v)) p[k] = v }
      const vars = json(body.variants, null)
      const ctx = { sellingPrice: p.sellingPrice, originalPrice: p.originalPrice, sku: p.sku, stockQuantity: p.stockQuantity }
      if (Array.isArray(vars) && vars.length) p.variants = syncVariants(vars, ctx)
      else if (p.variants.length <= 1) p.variants = syncVariants(null, ctx)
      else p.variants = p.variants.map((v, i) => ({ ...v, available: p.stockQuantity > 0, price: i === 0 && body.sellingPrice !== undefined ? p.sellingPrice : v.price, compare_at_price: i === 0 && body.originalPrice !== undefined ? p.originalPrice : v.compare_at_price }))
      db.prods[p._id] = p
      writeDb(db)
      return R({ message: 'Product updated successfully.', product: formatProduct(p, cats) })
    }
  }

  // ----- cart -----
  if (seg[0] === 'cart') {
    const c = requireCustomer(config, db)
    const items = db.carts[c._id] || []
    if (method === 'get') return R(cartResponse(db, c._id))
    if (method === 'delete' && !seg[1]) { db.carts[c._id] = []; writeDb(db); return R({ items: [], count: 0, subtotal: 0 }) }
    if (method === 'post') {
      const raw = findProduct(db, body.productId || body.handle)
      const cats = allCats(db)
      if (!raw || !visible(raw, cats)) fail(404, 'Product is not available.')
      const p = formatProduct(raw, cats)
      if (p.stockQuantity <= 0) fail(400, `"${p.name}" is currently out of stock.`)
      const v = p.variants.find((x) => String(x.id) === String(body.variantId)) || p.variants.find((x) => x.available) || p.variants[0]
      if (v.available === false) fail(400, 'Selected option is currently sold out.')
      const qty = Math.max(1, parseInt(body.quantity, 10) || 1)
      const hit = items.find((i) => i.productId === p._id && String(i.variantId) === String(v.id))
      const total = (hit?.quantity || 0) + qty
      if (total > p.stockQuantity) fail(400, `Only ${p.stockQuantity} unit(s) of "${p.name}" available.`)
      if (hit) hit.quantity = total
      else items.push({ _id: newId('item'), productId: p._id, variantId: String(v.id), variantTitle: v.title, quantity: qty })
      db.carts[c._id] = items
      writeDb(db)
      return R({ message: 'Added to cart.', ...cartResponse(db, c._id) })
    }
    const key = decodeURIComponent(seg[1] || '')
    const it = items.find((i) => i._id === key || String(i.variantId) === key)
    if (method === 'put') {
      const qty = parseInt(body.quantity, 10)
      if (Number.isNaN(qty) || qty < 0) fail(400, 'Valid quantity is required.')
      if (!it) fail(404, 'Cart item not found.')
      if (qty === 0) db.carts[c._id] = items.filter((i) => i !== it)
      else {
        const p = findProduct(db, it.productId)
        if (!p) fail(400, 'Product is no longer available.')
        if (qty > p.stockQuantity) fail(400, `Only ${p.stockQuantity} unit(s) of "${p.name}" available.`)
        it.quantity = qty
      }
      writeDb(db)
      return R(cartResponse(db, c._id))
    }
    if (method === 'delete') { db.carts[c._id] = items.filter((i) => i !== it); writeDb(db); return R(cartResponse(db, c._id)) }
  }

  // ----- wishlist -----
  if (seg[0] === 'wishlist') {
    const c = requireCustomer(config, db)
    const list = db.wish[c._id] || []
    if (method === 'get') return R(wishResponse(db, c._id))
    if (method === 'post') {
      const p = findProduct(db, body.productId || body.handle) || fail(404, 'Product not found.')
      if (!list.includes(p.handle)) list.push(p.handle)
      db.wish[c._id] = list
      writeDb(db)
      return R({ message: 'Added to wishlist.', ...wishResponse(db, c._id) })
    }
    if (method === 'delete') {
      const p = findProduct(db, seg[1])
      const h = p?.handle || decodeURIComponent(seg[1] || '')
      db.wish[c._id] = list.filter((x) => x !== h)
      writeDb(db)
      return R({ message: 'Removed from wishlist.', ...wishResponse(db, c._id) })
    }
  }

  // ----- orders -----
  if (seg[0] === 'orders') {
    if (method === 'get' && seg[1] && seg[1] !== 'my-orders') {
      const o = db.orders.find((x) => x._id === seg[1] || x.orderNumber === seg[1]) || fail(404, 'Order not found.')
      if (!isAdmin(config) && requireCustomer(config, db)._id !== o.customer) fail(403, 'You are not authorized to view this order.')
      return R({ order: orderView(db, o) })
    }
    const c = requireCustomer(config, db)
    if (method === 'get') return R({ orders: db.orders.filter((o) => o.customer === c._id).reverse() })
    if (method === 'post') {
      const info = body.customerInfo || {}
      const addr = body.shippingAddress || {}
      for (const f of ['firstName', 'lastName', 'email', 'phone']) if (!String(info[f] || '').trim()) fail(400, `Customer ${f} is required.`)
      for (const f of ['street', 'city', 'state', 'postalCode', 'country']) if (!String(addr[f] || '').trim()) fail(400, `Shipping ${f} is required.`)
      const source = Array.isArray(body.items) && body.items.length ? body.items : (db.carts[c._id] || []).map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity }))
      if (!source.length) fail(400, 'Your cart is empty.')
      const prepared = source.map((ri) => {
        const qty = Math.max(1, parseInt(ri.quantity ?? ri.qty, 10) || 0)
        const p = findProduct(db, ri.productId || ri.handle)
        if (!p || p.status !== 'active') fail(400, 'One or more products in your cart are no longer available.')
        const v = p.variants.find((x) => String(x.id) === String(ri.variantId)) || p.variants[0] || { id: `${p._id}-default`, title: 'Default Title', price: p.sellingPrice, available: p.stockQuantity > 0, sku: p.sku }
        if (v.available === false || p.stockQuantity < qty) fail(400, `Insufficient stock for "${p.name}". Available: ${p.stockQuantity}.`)
        const unitPrice = Number(v.price ?? p.sellingPrice)
        return { p, item: { _id: newId('oi'), product: p._id, productName: p.name, productHandle: p.handle, productImage: p.images?.[0] || '', variantId: String(v.id), variantTitle: v.title || 'Default Title', sku: v.sku || p.sku || '', unitPrice, quantity: qty, lineTotal: round(unitPrice * qty) } }
      })
      for (const { p, item } of prepared) {
        const stock = p.stockQuantity - item.quantity
        db.prods[p._id] = { ...p, stockQuantity: stock, variants: stock <= 0 ? p.variants.map((v) => ({ ...v, available: false })) : p.variants }
      }
      const subtotal = round(prepared.reduce((n, x) => n + x.item.lineTotal, 0))
      const t = now()
      const order = {
        _id: newId('ord'), orderNumber: `BRT-${t.slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`, customer: c._id,
        customerInfo: { firstName: String(info.firstName).trim(), lastName: String(info.lastName).trim(), email: String(info.email).trim().toLowerCase(), phone: String(info.phone).trim() },
        shippingAddress: { street: String(addr.street).trim(), city: String(addr.city).trim(), state: String(addr.state).trim(), postalCode: String(addr.postalCode).trim(), country: String(addr.country).trim() },
        items: prepared.map((x) => x.item), subtotal, shippingFee: 0, taxAmount: 0, totalAmount: subtotal, orderNote: String(body.orderNote || '').trim(),
        orderStatus: 'pending', paymentStatus: 'unpaid', paymentMethod: 'Pending Payment (No Gateway Configured)', createdAt: t, updatedAt: t,
      }
      db.orders.push(order)
      db.carts[c._id] = []
      writeDb(db)
      return R({ message: 'Order placed successfully. Payment is marked as Unpaid / Pending.', order }, 201)
    }
  }

  fail(404, `Route not found: ${path}`)
}

// axios adapter: lets the existing api/adminApi clients run unchanged against the local DB
export async function mockAdapter(config) {
  await new Promise((r) => setTimeout(r, 120))
  const url = new URL(config.url, 'http://mock')
  const path = url.pathname.replace(/^\/api/, '') || '/'
  const query = { ...Object.fromEntries(url.searchParams), ...(config.params || {}) }
  const method = (config.method || 'get').toLowerCase()
  try {
    const { status, data } = await handle(method, path, query, config)
    return { data, status, statusText: 'OK', headers: {}, config, request: {} }
  } catch (err) {
    const status = err.status || 500
    const response = { data: { message: err.message, ...(err.extra || {}) }, status, statusText: 'Error', headers: {}, config, request: {} }
    throw new AxiosError(err.message, status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST, config, {}, response)
  }
}
