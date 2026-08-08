import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import mongoSanitize from 'express-mongo-sanitize'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

// Routes
import authRoutes from './routes/auth.js'
import contactRoutes from './routes/contact.js'
import newsletterRoutes from './routes/newsletter.js'
import careerRoutes from './routes/careers.js'
import portfolioRoutes from './routes/portfolio.js'
import blogRoutes from './routes/blogs.js'
import serviceRoutes from './routes/services.js'
import testimonialRoutes from './routes/testimonials.js'
import adminRoutes from './routes/admin.js'
import { Admin } from './models/index.js'

dotenv.config()
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 5000

// ===== Trust Proxy (required for Vercel/reverse proxies) =====
app.set('trust proxy', 1)

// ===== Security Middleware =====
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}))
app.use(mongoSanitize())

// ===== Rate Limiting =====
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests, please try again later.' },
  validate: false,
})
app.use('/api/', limiter)

const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { error: 'Too many login attempts.' },
  validate: false,
})
app.use('/api/auth', authLimiter)

// ===== Core Middleware =====
app.use(compression())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))

// ===== CORS =====
const allowedOrigins = [
  process.env.CLIENT_URL,
  'https://redmoon-technology.vercel.app',
  'https://redmoon-technology-client.vercel.app',
  'https://redmoontechnology.com',
  'http://localhost:5173',
].filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// ===== Static Files =====
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ===== Routes =====
app.use('/api/auth', authRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/careers', careerRoutes)
app.use('/api/portfolio', portfolioRoutes)
app.use('/api/blogs', blogRoutes)
app.use('/api/services', serviceRoutes)
app.use('/api/testimonials', testimonialRoutes)
app.use('/api/admin', adminRoutes)

// ===== Health Check =====
app.get('/', (req, res) => {
  res.json({
    name: 'Red Moon Technology API',
    status: 'OK',
    endpoints: [
      '/api/auth',
      '/api/contact',
      '/api/newsletter',
      '/api/careers',
      '/api/portfolio',
      '/api/blogs',
      '/api/services',
      '/api/testimonials',
      '/api/admin',
    ],
    docs: 'Visit /api/health for live status',
  })
})

app.get('/api/health', (req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting']
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
    mongodb: dbStates[mongoose.connection.readyState] || 'unknown',
    hasMongoUri: !!process.env.MONGODB_URI,
  })
})

// ===== Serve React Build in Production =====
if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  const clientDist = path.join(__dirname, '../client/dist')
  app.use(express.static(clientDist))
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

// ===== 404 Handler =====
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// ===== Global Error Handler =====
app.use((err, req, res, next) => {
  console.error('Global error:', err.message, err.stack)
  const status = err.status || 500
  res.status(status).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  })
})

// ===== Database Connection =====
async function seedAdmin() {
  try {
    const existing = await Admin.findOne({ email: (process.env.ADMIN_EMAIL || 'admin@redmoontechnology.com').toLowerCase() })
    if (!existing) {
      await Admin.create({
        name: 'Red Moon Admin',
        email: process.env.ADMIN_EMAIL || 'admin@redmoontechnology.com',
        password: process.env.ADMIN_PASSWORD || 'RedMoon@2024',
        role: 'super_admin',
      })
      console.log('👤 Admin seeded successfully')
    }
  } catch (err) {
    console.error('Admin seed error:', err.message)
  }
}

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/redmoon_tech', {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    })
    console.log('✅ MongoDB connected')
    await seedAdmin()
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message)
    if (!process.env.VERCEL) {
      process.exit(1)
    }
    throw err
  }
}

export { connectDB }

if (!process.env.VERCEL) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`)
      console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`)
    })
  })
}

export default app
