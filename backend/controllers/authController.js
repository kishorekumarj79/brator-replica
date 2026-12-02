import Customer from '../models/Customer.js'
import { generateCustomerToken } from '../utils/generateToken.js'

function serializeCustomer(c) {
  return {
    _id: c._id,
    firstName: c.firstName,
    lastName: c.lastName,
    email: c.email,
    phone: c.phone,
    defaultAddress: c.defaultAddress,
    role: c.role,
    createdAt: c.createdAt,
  }
}

/**
 * POST /api/auth/register
 */
export async function registerCustomer(req, res, next) {
  try {
    const { firstName = '', lastName = '', email, password, phone = '' } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const existing = await Customer.findOne({ email: normalizedEmail })
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    const customer = await Customer.create({
      firstName: String(firstName).trim(),
      lastName: String(lastName).trim(),
      email: normalizedEmail,
      password: String(password),
      phone: String(phone).trim(),
    })

    const token = generateCustomerToken(customer._id)
    res.status(201).json({
      token,
      customer: serializeCustomer(customer),
    })
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/auth/login
 */
export async function loginCustomer(req, res, next) {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password.' })
    }

    const customer = await Customer.findOne({ email: String(email).trim().toLowerCase() }).select('+password')
    if (!customer || !(await customer.matchPassword(String(password)))) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    if (!customer.isActive) {
      return res.status(403).json({ message: 'Your account has been disabled. Please contact support.' })
    }

    const token = generateCustomerToken(customer._id)
    res.json({
      token,
      customer: serializeCustomer(customer),
    })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/auth/profile
 */
export async function getCustomerProfile(req, res) {
  res.json({ customer: serializeCustomer(req.customer) })
}

/**
 * PUT /api/auth/profile
 */
export async function updateCustomerProfile(req, res, next) {
  try {
    const customer = await Customer.findById(req.customer._id).select('+password')
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found.' })
    }

    const { firstName, lastName, phone, defaultAddress, currentPassword, newPassword } = req.body

    if (firstName !== undefined) customer.firstName = String(firstName).trim()
    if (lastName !== undefined) customer.lastName = String(lastName).trim()
    if (phone !== undefined) customer.phone = String(phone).trim()

    if (defaultAddress && typeof defaultAddress === 'object') {
      customer.defaultAddress = {
        street: String(defaultAddress.street ?? customer.defaultAddress?.street ?? '').trim(),
        city: String(defaultAddress.city ?? customer.defaultAddress?.city ?? '').trim(),
        state: String(defaultAddress.state ?? customer.defaultAddress?.state ?? '').trim(),
        postalCode: String(defaultAddress.postalCode ?? customer.defaultAddress?.postalCode ?? '').trim(),
        country: String(defaultAddress.country ?? customer.defaultAddress?.country ?? 'United States').trim(),
      }
    }

    if (newPassword) {
      if (String(newPassword).length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters.' })
      }
      if (!currentPassword || !(await customer.matchPassword(String(currentPassword)))) {
        return res.status(400).json({ message: 'Current password is incorrect.' })
      }
      customer.password = String(newPassword)
    }

    await customer.save()
    res.json({
      message: 'Profile updated successfully.',
      customer: serializeCustomer(customer),
    })
  } catch (err) {
    next(err)
  }
}
