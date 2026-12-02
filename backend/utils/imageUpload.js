import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { v2 as cloudinary } from 'cloudinary'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const UPLOADS_DIR = path.resolve(__dirname, '../uploads')

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  )
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  })
}

/**
 * Upload a multer file buffer/disk file to Cloudinary if configured,
 * or persist to backend/uploads/ and return a public URL path (/uploads/...).
 */
export async function storeUploadedImage(file, folder = 'brator/products') {
  if (!file) return null

  if (isCloudinaryConfigured()) {
    configureCloudinary()
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (err, res) => (err ? reject(err) : resolve(res))
      )
      stream.end(file.buffer)
    })
    return result.secure_url
  }

  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg'
  const base = path
    .basename(file.originalname || 'image', ext)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}-${base || 'img'}${ext}`
  const targetPath = path.join(UPLOADS_DIR, filename)
  fs.writeFileSync(targetPath, file.buffer)
  return `/uploads/${filename}`
}

export async function storeMultipleImages(files = [], folder = 'brator/products') {
  if (!Array.isArray(files) || files.length === 0) return []
  return Promise.all(files.map((f) => storeUploadedImage(f, folder)))
}
