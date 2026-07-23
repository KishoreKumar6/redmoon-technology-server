import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET
const CLOUDINARY_FOLDER = process.env.CLOUDINARY_FOLDER || 'redmoon'

export const hasCloudinaryConfig = Boolean(
  CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET
)

function buildSignature(params) {
  const stringToSign = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('&')

  return crypto
    .createHash('sha1')
    .update(`${stringToSign}${CLOUDINARY_API_SECRET}`)
    .digest('hex')
}

export async function uploadImageToCloudinary(filePath, folder = CLOUDINARY_FOLDER) {
  if (!hasCloudinaryConfig) return null

  const buffer = await fs.readFile(filePath)
  const timestamp = Math.floor(Date.now() / 1000)
  const params = { folder, timestamp }
  const signature = buildSignature(params)
  const formData = new FormData()
  const filename = path.basename(filePath)

  formData.append('file', new Blob([buffer]), filename)
  formData.append('api_key', CLOUDINARY_API_KEY)
  formData.append('timestamp', String(timestamp))
  formData.append('signature', signature)
  if (folder) formData.append('folder', folder)

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    )

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(data?.error?.message || 'Cloudinary upload failed')
    }

    return data.secure_url || data.url || null
  } finally {
    await fs.unlink(filePath).catch(() => {})
  }
}
