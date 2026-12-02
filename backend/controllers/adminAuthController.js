import Admin from '../models/Admin.js'
import { generateAdminToken } from '../utils/generateToken.js'

/**
 * POST /api/admin/login
 * Authenticate an existing admin account (no public registration allowed).
 */
export async function adminLogin(req, res, next) {
  try {
    const { email, password, rememberMe } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password.' })
    }

    const admin = await Admin.findOne({ email: String(email).trim().toLowerCase() }).select('+password')
    if (!admin) {
      return res.status(401).json({ message: 'Invalid admin email or password.' })
    }

    if (!admin.isActive) {
      return res.status(403).json({ message: 'This admin account has been deactivated.' })
    }

    const isMatch = await admin.matchPassword(String(password))
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid admin email or password.' })
    }

    admin.lastLogin = new Date()
    await admin.save({ validateBeforeSave: false })

    const token = generateAdminToken(admin, Boolean(rememberMe))

    res.json({
      token,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLogin: admin.lastLogin,
      },
    })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/admin/profile
 */
export async function getAdminProfile(req, res) {
  res.json({
    admin: {
      _id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      lastLogin: req.admin.lastLogin,
      createdAt: req.admin.createdAt,
    },
  })
}
