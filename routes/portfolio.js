import express from 'express'
import { Portfolio } from '../models/index.js'
const router = express.Router()
router.get('/', async (req, res) => {
  try {
    const { category } = req.query
    const filter = category && category !== 'All' ? { category } : {}
    const items = await Portfolio.find(filter).sort({ order: 1, createdAt: -1 })
    res.json(items)
  } catch (err) { res.status(500).json({ error: err.message }) }
})
router.get('/:slug', async (req, res) => {
  try {
    const item = await Portfolio.findOne({ slug: req.params.slug })
    if (!item) return res.status(404).json({ error: 'Not found' })
    res.json(item)
  } catch (err) { res.status(500).json({ error: err.message }) }
})
export default router
