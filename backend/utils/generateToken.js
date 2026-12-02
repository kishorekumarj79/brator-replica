import jwt from 'jsonwebtoken'

/**
 * Generate a signed JWT for customer or admin authentication.
 */
export function generateCustomerToken(customerId) {
  return jwt.sign(
    { id: customerId, role: 'customer', type: 'customer' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

export function generateAdminToken(admin, rememberMe = false) {
  const expiresIn = rememberMe
    ? process.env.ADMIN_REMEMBER_EXPIRES_IN || '14d'
    : process.env.ADMIN_JWT_EXPIRES_IN || '1d'
  return jwt.sign(
    { id: admin._id, role: admin.role || 'admin', type: 'admin' },
    process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET,
    { expiresIn }
  )
}
