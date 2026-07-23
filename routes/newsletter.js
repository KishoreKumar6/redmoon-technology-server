// newsletter.js
import express from 'express'
import { Newsletter } from '../models/index.js'
const router = express.Router()

router.post('/subscribe', async (req, res) => {
  try {
    const { email } = req.body
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email required' })
    }
    const exists = await Newsletter.findOne({ email: email.toLowerCase() })
    if (exists) {
      if (!exists.isActive) { exists.isActive = true; await exists.save(); return res.json({ message: 'Resubscribed!' }) }
      return res.status(409).json({ error: 'Already subscribed' })
    }
    await Newsletter.create({ email: email.toLowerCase() })
    res.status(201).json({ message: 'Subscribed successfully!' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body
    await Newsletter.findOneAndUpdate({ email: email.toLowerCase() }, { isActive: false, unsubscribedAt: new Date() })
    res.json({ message: 'Unsubscribed' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

export default router
