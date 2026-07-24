import express from 'express'
import { protect } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import {
  Contact, Newsletter, Portfolio, Blog, Career, Application,
  Service, Testimonial, Settings, Admin
} from '../models/index.js'
import { uploadImageToCloudinary } from '../utils/cloudinary.js'

const router = express.Router()

// All admin routes are protected
router.use(protect)

// ===== Dashboard Stats =====
router.get('/stats', async (req, res) => {
  try {
    const [contacts, subscribers, projects, blogs] = await Promise.all([
      Contact.countDocuments(),
      Newsletter.countDocuments({ isActive: true }),
      Portfolio.countDocuments(),
      Blog.countDocuments({ status: 'published' }),
    ])
    res.json({ contacts, subscribers, projects, blogs })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ===== Contacts =====
router.get('/contacts', async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query
    const filter = {}
    if (status) filter.status = status
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { service: { $regex: search, $options: 'i' } },
    ]
    const contacts = await Contact.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit))
    res.json(contacts)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.patch('/contacts/:id', async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(contact)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/contacts/:id', async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ===== Newsletter =====
router.get('/newsletter', async (req, res) => {
  try {
    const subs = await Newsletter.find({ isActive: true }).sort('-subscribedAt')
    res.json(subs)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/newsletter/:id', async (req, res) => {
  try {
    await Newsletter.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ===== Portfolio =====
router.get('/portfolio', async (req, res) => {
  try {
    const items = await Portfolio.find().sort({ order: 1, createdAt: -1 })
    res.json(items)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/portfolio', upload.array('images', 10), async (req, res) => {
  try {
    const images = []
    for (const file of req.files || []) {
      const url = await uploadImageToCloudinary(file.buffer || file.path, 'redmoon/portfolio', file.originalname)
      images.push(url || `/uploads/images/${file.filename}`)
    }
    const tech = req.body.tech ? req.body.tech.split(',').map(t => t.trim()) : []
    const item = await Portfolio.create({ ...req.body, tech, images })
    res.status(201).json(item)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.put('/portfolio/:id', upload.array('images', 10), async (req, res) => {
  try {
    const tech = req.body.tech ? req.body.tech.split(',').map(t => t.trim()) : []
    const updates = { ...req.body, tech }
    if (req.files?.length) {
      updates.images = []
      for (const file of req.files) {
        const url = await uploadImageToCloudinary(file.buffer || file.path, 'redmoon/portfolio', file.originalname)
        updates.images.push(url || `/uploads/images/${file.filename}`)
      }
    }
    const item = await Portfolio.findByIdAndUpdate(req.params.id, updates, { new: true })
    res.json(item)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/portfolio/:id', async (req, res) => {
  try {
    await Portfolio.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ===== Blogs =====
router.get('/blogs', async (req, res) => {
  try {
    const blogs = await Blog.find().sort('-createdAt').select('-content')
    res.json(blogs)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.get('/blogs/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
    if (!blog) return res.status(404).json({ error: 'Not found' })
    res.json(blog)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/blogs', upload.single('featuredImage'), async (req, res) => {
  try {
    const updates = { ...req.body }
    if (req.file) {
      const url = await uploadImageToCloudinary(req.file.buffer || req.file.path, 'redmoon/blogs', req.file.originalname)
      updates.featuredImage = url || `/uploads/images/${req.file.filename}`
    }
    if (req.body.tags) updates.tags = req.body.tags.split(',').map(t => t.trim())
    if (updates.status === 'published' && !updates.publishedAt) updates.publishedAt = new Date()
    const blog = await Blog.create(updates)
    res.status(201).json(blog)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.put('/blogs/:id', upload.single('featuredImage'), async (req, res) => {
  try {
    const updates = { ...req.body }
    if (req.file) {
      const url = await uploadImageToCloudinary(req.file.buffer || req.file.path, 'redmoon/blogs', req.file.originalname)
      updates.featuredImage = url || `/uploads/images/${req.file.filename}`
    }
    if (req.body.tags) updates.tags = req.body.tags.split(',').map(t => t.trim())
    if (updates.status === 'published') {
      const existing = await Blog.findById(req.params.id)
      if (existing?.status !== 'published') updates.publishedAt = new Date()
    }
    const blog = await Blog.findByIdAndUpdate(req.params.id, updates, { new: true })
    res.json(blog)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/blogs/:id', async (req, res) => {
  try {
    await Blog.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ===== Careers =====
router.get('/careers', async (req, res) => {
  try {
    const jobs = await Career.find().sort('-createdAt')
    res.json(jobs)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/careers', async (req, res) => {
  try {
    const job = await Career.create(req.body)
    res.status(201).json(job)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/careers/:id', async (req, res) => {
  try {
    await Career.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// Applications
router.get('/applications', async (req, res) => {
  try {
    const apps = await Application.find().sort('-createdAt')
    res.json(apps)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.patch('/applications/:id', async (req, res) => {
  try {
    const app = await Application.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(app)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ===== Services =====
router.get('/services', async (req, res) => {
  try {
    const services = await Service.find().sort({ order: 1 })
    res.json(services)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/services', upload.single('image'), async (req, res) => {
  try {
    const updates = { ...req.body }
    if (req.file) {
      const url = await uploadImageToCloudinary(req.file.buffer || req.file.path, 'redmoon/services', req.file.originalname)
      updates.image = url || `/uploads/images/${req.file.filename}`
    }
    if (req.body.features) updates.features = req.body.features.split(',').map(f => f.trim())
    const svc = await Service.create(updates)
    res.status(201).json(svc)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.put('/services/:id', upload.single('image'), async (req, res) => {
  try {
    const updates = { ...req.body }
    if (req.file) {
      const url = await uploadImageToCloudinary(req.file.buffer || req.file.path, 'redmoon/services', req.file.originalname)
      updates.image = url || `/uploads/images/${req.file.filename}`
    }
    if (req.body.features) updates.features = req.body.features.split(',').map(f => f.trim())
    const svc = await Service.findByIdAndUpdate(req.params.id, updates, { new: true })
    res.json(svc)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/services/:id', async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ===== Testimonials =====
router.get('/testimonials', async (req, res) => {
  try {
    const items = await Testimonial.find().sort({ order: 1 })
    res.json(items)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/testimonials', upload.single('avatar'), async (req, res) => {
  try {
    const updates = { ...req.body }
    if (req.file) {
      const url = await uploadImageToCloudinary(req.file.buffer || req.file.path, 'redmoon/testimonials', req.file.originalname)
      updates.avatar = url || `/uploads/images/${req.file.filename}`
    }
    const item = await Testimonial.create(updates)
    res.status(201).json(item)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.put('/testimonials/:id', upload.single('avatar'), async (req, res) => {
  try {
    const updates = { ...req.body }
    if (req.file) {
      const url = await uploadImageToCloudinary(req.file.buffer || req.file.path, 'redmoon/testimonials', req.file.originalname)
      updates.avatar = url || `/uploads/images/${req.file.filename}`
    }
    const item = await Testimonial.findByIdAndUpdate(req.params.id, updates, { new: true })
    res.json(item)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/testimonials/:id', async (req, res) => {
  try {
    await Testimonial.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ===== Settings =====
router.get('/settings', async (req, res) => {
  try {
    const settings = await Settings.find()
    const result = {}
    settings.forEach(s => { result[s.key] = s.value })
    res.json(result)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/settings', async (req, res) => {
  try {
    const updates = Object.entries(req.body)
    await Promise.all(updates.map(([key, value]) =>
      Settings.findOneAndUpdate({ key }, { key, value }, { upsert: true, new: true })
    ))
    res.json({ message: 'Settings saved' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ===== Profile =====
router.get('/profile', (req, res) => {
  res.json({ admin: { id: req.admin._id, name: req.admin.name, email: req.admin.email, role: req.admin.role } })
})

router.put('/profile', async (req, res) => {
  try {
    const { name, email } = req.body
    const admin = await Admin.findByIdAndUpdate(req.admin._id, { name, email }, { new: true })
    res.json(admin)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

export default router
