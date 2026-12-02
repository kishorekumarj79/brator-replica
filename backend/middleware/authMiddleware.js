import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'
import Customer from '../models/Customer.js'

function extractBearer(req) {
  const header = req.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice(7).trim()
  return null
}

/**
 * Protect customer routes using customer JWT.
 */
export async function protectCustomer(req, res, next) {
  try {
    const token = extractBearer(req)
    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' })
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (decoded.type !== 'customer' && decoded.role !== 'customer') {
      return res.status(403).json({ message: 'Customer access required.' })
    }
    const customer = await Customer.findById(decoded.id)
    if (!customer || !customer.isActive) {
      return res.status(401).json({ message: 'Account not found or inactive.' })
    }
    req.customer = customer
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session. Please log in again.' })
  }
}

/**
 * Protect admin routes using admin JWT + role check.
 */
export async function protectAdmin(req, res, next) {
  try {
    const token = extractBearer(req)
    if (!token) {
      return res.status(401).json({ message: 'Admin authentication required.' })
    }
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET)
    if (decoded.type !== 'admin' || !['admin', 'superadmin'].includes(decoded.role)) {
      return res.status(403).json({ message: 'Forbidden: Admin privileges required.' })
    }
    const admin = await Admin.findById(decoded.id)
    if (!admin || !admin.isActive) {
      return res.status(401).json({ message: 'Admin account not found or deactivated.' })
    }
    req.admin = admin
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired admin session.' })
  }
}

/**
 * Optional admin detection (for public routes that behave differently for authenticated admins,
 * e.g., viewing draft products or inactive categories).
 */
export async function optionalAdmin(req, _res, next) {
  try {
    const token = extractBearer(req)
    if (!token) return next()
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET)
    if (decoded.type === 'admin' && ['admin', 'superadmin'].includes(decoded.role)) {
      const admin = await Admin.findById(decoded.id)
      if (admin && admin.isActive) req.admin = admin
    }
  } catch {
    // ignore invalid/customer tokens on optional admin middleware
  }
  next()
}

/**
 * Allow either the owning customer (verified downstream) or an admin.
 */
export async function protectCustomerOrAdmin(req, res, next) {
  try {
    const token = extractBearer(req)
    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' })
    }
    // Try customer secret first, then admin secret
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      if (decoded.type === 'customer' || decoded.role === 'customer') {
        const customer = await Customer.findById(decoded.id)
        if (customer && customer.isActive) {
          req.customer = customer
          return next()
        }
      }
    } catch {
      // fallback to admin secret
    }

    const decodedAdmin = jwt.verify(token, process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET)
    if (decodedAdmin.type === 'admin' && ['admin', 'superadmin'].includes(decodedAdmin.role)) {
      const admin = await Admin.findById(decodedAdmin.id)
      if (admin && admin.isActive) {
        req.admin = admin
        return next()
      }
    }
    return res.status(401).json({ message: 'Unauthorized.' })
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' })
  }
}
