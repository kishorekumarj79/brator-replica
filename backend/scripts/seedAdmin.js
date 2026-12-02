import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import Admin from '../models/Admin.js'

/**
 * Seed the initial admin account from environment variables.
 * Safe to run multiple times (idempotent).
 */
export async function seedAdmin({ reset = false } = {}) {
  const name = process.env.ADMIN_SEED_NAME || 'Brator Store Admin'
  const email = (process.env.ADMIN_SEED_EMAIL || 'admin@bratorparts.com').trim().toLowerCase()
  const password = process.env.ADMIN_SEED_PASSWORD || 'ChangeMe@Brator2026!'

  let admin = await Admin.findOne({ email }).select('+password')
  if (admin) {
    if (reset) {
      admin.name = name
      admin.password = password
      admin.isActive = true
      await admin.save()
      return { action: 'updated', admin }
    }
    return { action: 'exists', admin }
  }

  admin = await Admin.create({
    name,
    email,
    password,
    role: 'superadmin',
    isActive: true,
  })
  return { action: 'created', admin }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const reset = process.argv.includes('--reset')
  connectDB()
    .then(async () => {
      const { action, admin } = await seedAdmin({ reset })
      console.log(`Admin seed ${action}: ${admin.email} (role: ${admin.role})`)
      await mongoose.disconnect()
      process.exit(0)
    })
    .catch((err) => {
      console.error('Admin seed failed:', err.message)
      process.exit(1)
    })
}
