import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const isVercel = Boolean(process.env.VERCEL)

const storage = isVercel
  ? multer.memoryStorage()
  : (() => {
      const __dirname = path.dirname(fileURLToPath(import.meta.url))
      const uploadDir = path.join(__dirname, '../uploads')
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

      return multer.diskStorage({
        destination: (req, file, cb) => {
          const folder = path.join(uploadDir, file.fieldname === 'resume' ? 'resumes' : 'images')
          if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true })
          cb(null, folder)
        },
        filename: (req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
          cb(null, `${unique}${path.extname(file.originalname)}`)
        },
      })
    })()

const fileFilter = (req, file, cb) => {
  const imageTypes = /jpeg|jpg|png|gif|webp|svg/
  const docTypes = /pdf|doc|docx/
  const ext = path.extname(file.originalname).toLowerCase().slice(1)

  if (imageTypes.test(ext) || docTypes.test(ext)) {
    cb(null, true)
  } else {
    cb(new Error('Invalid file type. Only images and documents allowed.'))
  }
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
})
