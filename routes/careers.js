import express from 'express'
import { Career, Application } from '../models/index.js'
import { upload } from '../middleware/upload.js'
import { sendApplicationConfirmation } from '../services/email.js'

const router = express.Router()

// GET /api/careers — public
router.get('/', async (req, res) => {
  try {
    const jobs = await Career.find({ isActive: true }).sort('-createdAt')
    res.json(jobs)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// POST /api/careers/apply — public
router.post('/apply', upload.single('resume'), async (req, res) => {
  try {
    const { name, email, phone, linkedin, cover, jobId, jobTitle } = req.body
    if (!name || !email) return res.status(400).json({ error: 'Name and email required' })

    const resumeUrl = req.file ? `/uploads/resumes/${req.file.filename}` : null

    const app = await Application.create({ jobId, jobTitle, name, email, phone, linkedin, cover, resumeUrl })

    // Confirm email
    sendApplicationConfirmation({ name, email, jobTitle }).catch(e => console.error(e.message))

    res.status(201).json({ message: 'Application submitted!', id: app._id })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

export default router
