import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

// ===== Admin Model =====
const adminSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['super_admin', 'admin'], default: 'admin' },
  avatar: { type: String },
  lastLogin: { type: Date },
}, { timestamps: true })

adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

adminSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password)
}

export const Admin = mongoose.model('Admin', adminSchema)

// ===== Contact Model =====
const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  company: { type: String, trim: true },
  service: { type: String, trim: true },
  message: { type: String, required: true, maxlength: 2000 },
  status: { type: String, enum: ['new', 'read', 'replied', 'archived'], default: 'new' },
  ipAddress: { type: String },
}, { timestamps: true })

export const Contact = mongoose.model('Contact', contactSchema)

// ===== Newsletter Model =====
const newsletterSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  isActive: { type: Boolean, default: true },
  subscribedAt: { type: Date, default: Date.now },
  unsubscribedAt: { type: Date },
}, { timestamps: true })

export const Newsletter = mongoose.model('Newsletter', newsletterSchema)

// ===== Portfolio Model =====
const portfolioSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, unique: true },
  category: { type: String, required: true },
  desc: { type: String },
  tech: [{ type: String }],
  client: { type: String },
  completionDate: { type: Date },
  liveUrl: { type: String },
  githubUrl: { type: String },
  images: [{ type: String }],
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, { timestamps: true })

portfolioSchema.pre('save', function (next) {
  if (!this.slug) {
    this.slug = this.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  }
  next()
})

export const Portfolio = mongoose.model('Portfolio', portfolioSchema)

// ===== Blog Model =====
const blogSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, unique: true },
  content: { type: String, required: true },
  excerpt: { type: String, maxlength: 300 },
  category: { type: String },
  tags: [{ type: String }],
  featuredImage: { type: String },
  author: { type: String, default: 'Red Moon Team' },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  metaTitle: { type: String },
  metaDesc: { type: String },
  views: { type: Number, default: 0 },
  readTime: { type: String },
  publishedAt: { type: Date },
}, { timestamps: true })

blogSchema.pre('save', function (next) {
  if (!this.slug) {
    this.slug = this.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  }
  if (this.content && !this.readTime) {
    const words = this.content.split(/\s+/).length
    this.readTime = `${Math.ceil(words / 200)} min`
  }
  next()
})

export const Blog = mongoose.model('Blog', blogSchema)

// ===== Career Model =====
const careerSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  department: { type: String },
  type: { type: String, enum: ['Full-time', 'Part-time', 'Freelance', 'Internship'], default: 'Full-time' },
  location: { type: String },
  desc: { type: String, required: true },
  requirements: [{ type: String }],
  isActive: { type: Boolean, default: true },
  closingDate: { type: Date },
}, { timestamps: true })

export const Career = mongoose.model('Career', careerSchema)

// ===== Application Model =====
const applicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career' },
  jobTitle: { type: String },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  linkedin: { type: String },
  cover: { type: String },
  resumeUrl: { type: String },
  status: { type: String, enum: ['pending', 'reviewed', 'shortlisted', 'rejected'], default: 'pending' },
}, { timestamps: true })

export const Application = mongoose.model('Application', applicationSchema)

// ===== Service Model =====
const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  icon: { type: String },
  desc: { type: String },
  features: [{ type: String }],
  image: { type: String },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

serviceSchema.pre('save', function (next) {
  if (!this.slug) {
    this.slug = this.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  }
  next()
})

export const Service = mongoose.model('Service', serviceSchema)

// ===== Testimonial Model =====
const testimonialSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String },
  company: { type: String },
  content: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  avatar: { type: String },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
}, { timestamps: true })

export const Testimonial = mongoose.model('Testimonial', testimonialSchema)

// ===== Settings Model =====
const settingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: mongoose.Schema.Types.Mixed },
  group: { type: String, default: 'general' },
}, { timestamps: true })

export const Settings = mongoose.model('Settings', settingsSchema)
