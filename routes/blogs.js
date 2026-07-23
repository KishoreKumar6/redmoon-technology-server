import express from 'express'
import { Blog } from '../models/index.js'
const router = express.Router()
router.get('/', async (req, res) => {
  try {
    const { category, search, page = 1, limit = 9 } = req.query
    const filter = { status: 'published' }
    if (category && category !== 'All') filter.category = category
    if (search) filter.$or = [{ title: { $regex: search, $options: 'i' } }, { excerpt: { $regex: search, $options: 'i' } }]
    const total = await Blog.countDocuments(filter)
    const blogs = await Blog.find(filter).sort('-publishedAt').skip((page - 1) * limit).limit(Number(limit)).select('-content')
    res.json({ blogs, total, pages: Math.ceil(total / limit) })
  } catch (err) { res.status(500).json({ error: err.message }) }
})
router.get('/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOneAndUpdate({ slug: req.params.slug, status: 'published' }, { $inc: { views: 1 } }, { new: true })
    if (!blog) return res.status(404).json({ error: 'Not found' })
    res.json(blog)
  } catch (err) { res.status(500).json({ error: err.message }) }
})
export default router
