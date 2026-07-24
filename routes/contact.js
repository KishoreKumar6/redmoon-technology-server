import express from 'express'
import { Contact } from '../models/index.js'
import { sendContactNotification } from '../services/email.js'
import rateLimit from 'express-rate-limit'

const router = express.Router()

const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: { error: 'Too many submissions' }, validate: { xForwardedForHeader: false } })

// POST /api/contact
router.post('/', contactLimiter, async (req, res) => {
  try {
    const { name, email, phone, company, service, message } = req.body

    if (!name || !message) {
      return res.status(400).json({ error: 'Name and message are required' })
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' })
    }

    const contact = await Contact.create({
      name: name.trim(),
      email: email?.trim().toLowerCase() || undefined,
      phone: phone?.trim(),
      company: company?.trim(),
      service,
      message: message.trim(),
      ipAddress: req.ip,
    })

    // Send emails (non-blocking)
    sendContactNotification({ name, email, phone, company, service, message }).catch(err => {
      console.error('Email send failed:', err.message)
    })

    res.status(201).json({ message: 'Enquiry received successfully', id: contact._id })
  } catch (err) {
    console.error('Contact submission error:', err.message, err.stack)
    res.status(500).json({ error: err.message })
  }
})

export default router
