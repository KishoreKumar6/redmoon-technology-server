import jwt from 'jsonwebtoken'
import { Admin } from '../models/index.js'

export const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) return res.status(401).json({ error: 'Not authorized — no token' })

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'redmoon_secret_2024')
    const admin = await Admin.findById(decoded.id)
    if (!admin) return res.status(401).json({ error: 'Admin not found' })

    req.admin = admin
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

export const superAdmin = (req, res, next) => {
  if (req.admin?.role !== 'super_admin') {
    return res.status(403).json({ error: 'Super admin access required' })
  }
  next()
}
