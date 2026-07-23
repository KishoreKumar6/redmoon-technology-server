import express from 'express'
import { Testimonial } from '../models/index.js'
const router = express.Router()
router.get('/', async (req, res) => {
  try {
    const items = await Testimonial.find({ isActive: true }).sort({ order: 1 })
    res.json(items)
  } catch (err) { res.status(500).json({ error: err.message }) }
})
export default router
