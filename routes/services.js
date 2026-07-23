import express from 'express'
import { Service } from '../models/index.js'
const router = express.Router()
router.get('/', async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ order: 1 })
    res.json(services)
  } catch (err) { res.status(500).json({ error: err.message }) }
})
export default router
