import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { Admin, Service, Testimonial, Portfolio, Blog, Career } from '../models/index.js'

dotenv.config()

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/redmoon_tech')
    console.log('✅ Connected to MongoDB')

    // Clear existing data
    await Promise.all([
      Admin.deleteMany({}),
      Service.deleteMany({}),
      Testimonial.deleteMany({}),
      Portfolio.deleteMany({}),
      Blog.deleteMany({}),
      Career.deleteMany({}),
    ])
    console.log('🗑️  Cleared existing data')

    // Create super admin
    await Admin.create({
      name: 'Red Moon Admin',
      email: process.env.ADMIN_EMAIL || 'admin@redmoontechnology.com',
      password: process.env.ADMIN_PASSWORD || 'RedMoon@2024',
      role: 'super_admin',
    })
    console.log('👤 Admin created')

    // Seed services
    await Service.insertMany([
      { title: 'Website Development', icon: '🌐', slug: 'website-development', desc: 'Premium websites built with React, Next.js, and modern tech stacks.', features: ['Responsive Design', 'SEO Ready', 'CMS Integration', 'Performance Optimized'], order: 1 },
      { title: 'Mobile App Development', icon: '📱', slug: 'mobile-app-development', desc: 'iOS and Android apps built with Flutter and React Native.', features: ['Cross Platform', 'Push Notifications', 'Offline Support', 'App Store Ready'], order: 2 },
      { title: 'Digital Marketing', icon: '📣', slug: 'digital-marketing', desc: 'ROI-driven campaigns on Facebook, Google, and Instagram.', features: ['Facebook Ads', 'Google Ads', 'Lead Generation', 'Monthly Reports'], order: 3 },
      { title: 'SEO Optimization', icon: '🔍', slug: 'seo-optimization', desc: 'Technical and content SEO to dominate search rankings.', features: ['Technical Audit', 'Keyword Research', 'Link Building', 'Core Web Vitals'], order: 4 },
      { title: 'E-Commerce Development', icon: '🛒', slug: 'ecommerce-development', desc: 'Custom stores on Shopify, WooCommerce, or MERN.', features: ['Payment Gateway', 'Inventory Management', 'Order Tracking', 'Admin Dashboard'], order: 5 },
      { title: 'CRM Development', icon: '📊', slug: 'crm-development', desc: 'Custom CRM systems with sales pipelines and analytics.', features: ['Lead Management', 'Sales Pipeline', 'Invoice Generation', 'Analytics'], order: 6 },
      { title: 'UI/UX Design', icon: '🎨', slug: 'ui-ux-design', desc: 'Research-driven Figma designs that convert and delight.', features: ['Wireframing', 'Figma Prototypes', 'Design Systems', 'Usability Testing'], order: 7 },
      { title: 'WhatsApp Automation', icon: '💬', slug: 'whatsapp-automation', desc: 'Official WhatsApp API for bulk messaging and chatbots.', features: ['Bulk Messaging', 'Chatbot Builder', 'Lead Automation', 'CRM Integration'], order: 8 },
    ])
    console.log('🔧 Services seeded')

    // Seed testimonials
    await Testimonial.insertMany([
      { name: 'Arjun Mehta', role: 'CEO', company: 'TechVentures', content: 'Red Moon delivered an outstanding MERN platform. The code quality and attention to detail is exceptional.', rating: 5, order: 1 },
      { name: 'Priya Sharma', role: 'Founder', company: 'StyleBrand', content: 'Our e-commerce site saw a 3x increase in conversions within the first month. Incredible team.', rating: 5, order: 2 },
      { name: 'Karan Patel', role: 'CTO', company: 'DataFlow', content: 'The custom CRM transformed how we manage leads and sales. Delivered in weeks, works perfectly.', rating: 5, order: 3 },
      { name: 'Kavya Nair', role: 'Marketing Head', company: 'GrowthCo', content: 'From digital marketing to website redesign, Red Moon handled everything seamlessly. Traffic doubled.', rating: 5, order: 4 },
    ])
    console.log('💬 Testimonials seeded')

    // Seed portfolio
    await Portfolio.insertMany([
      { title: 'Anubhuthi Foundation', slug: 'anubhuthi-foundation', category: 'Website', desc: 'Spiritual organization platform with donation system, events, and volunteer management.', tech: ['React', 'Node.js', 'MongoDB', 'Razorpay'], client: 'Anubhuthi Foundation', featured: true, order: 1 },
      { title: 'AquaFlow E-Commerce', slug: 'aquaflow-ecommerce', category: 'E-Commerce', desc: 'Full-featured water products store with inventory, orders, and multi-payment support.', tech: ['Next.js', 'Stripe', 'MongoDB'], client: 'AquaFlow Ltd', featured: true, order: 2 },
      { title: 'DoorMart Delivery App', slug: 'doormart-delivery', category: 'Mobile App', desc: 'Multi-role grocery delivery platform with real-time tracking.', tech: ['Flutter', 'Firebase', 'Google Maps'], client: 'DoorMart', featured: true, order: 3 },
      { title: 'GreenLeaf CRM', slug: 'greenleaf-crm', category: 'CRM', desc: 'Lead pipeline, customer tracking, invoice generation, and analytics.', tech: ['React', 'Express', 'MongoDB', 'Recharts'], client: 'GreenLeaf Solutions', order: 4 },
      { title: 'Laksh Automations', slug: 'laksh-automations', category: 'Website', desc: 'B2B industrial automation site with product catalog and enquiry system.', tech: ['React', 'Tailwind', 'Framer Motion'], client: 'Laksh Automations', order: 5 },
      { title: 'MediTrack Dashboard', slug: 'meditrack-dashboard', category: 'Dashboard', desc: 'Healthcare analytics dashboard with real-time patient metrics.', tech: ['React', 'Recharts', 'Node.js'], client: 'MediTrack', order: 6 },
    ])
    console.log('📁 Portfolio seeded')

    // Seed blogs
    await Blog.insertMany([
      {
        title: 'Why Your Business Needs a Mobile App in 2024',
        slug: 'business-mobile-app-2024',
        excerpt: 'Mobile apps are no longer a luxury — they\'re a competitive necessity. Here\'s why your business needs one now.',
        content: '<p>Mobile apps are essential for modern businesses...</p>',
        category: 'Mobile',
        tags: ['Mobile', 'Flutter', 'React Native'],
        status: 'published',
        publishedAt: new Date('2024-11-15'),
        readTime: '5 min',
      },
      {
        title: 'The Ultimate Guide to Technical SEO',
        slug: 'technical-seo-guide',
        excerpt: 'From Core Web Vitals to structured data, this guide covers everything you need to rank higher.',
        content: '<p>Technical SEO is the foundation of every successful online presence...</p>',
        category: 'SEO',
        tags: ['SEO', 'Technical SEO', 'Google'],
        status: 'published',
        publishedAt: new Date('2024-11-08'),
        readTime: '8 min',
      },
      {
        title: 'React vs Next.js: Which Should You Choose?',
        slug: 'react-vs-nextjs',
        excerpt: 'Both are powerful — but the right choice depends on your project. We break down the trade-offs.',
        content: '<p>When building a modern web application, one of the first decisions you\'ll face is...</p>',
        category: 'Development',
        tags: ['React', 'Next.js', 'Frontend'],
        status: 'published',
        publishedAt: new Date('2024-10-30'),
        readTime: '6 min',
      },
    ])
    console.log('📝 Blogs seeded')

    // Seed jobs
    await Career.insertMany([
      { title: 'Full Stack Developer', department: 'Engineering', type: 'Full-time', location: 'Ranipet / Remote', desc: 'Build and maintain scalable web applications using React, Node.js, and MongoDB.', requirements: ['2+ years React & Node.js', 'MongoDB', 'REST API design', 'Git proficiency'] },
      { title: 'Flutter Developer', department: 'Mobile', type: 'Full-time', location: 'Ranipet / Remote', desc: 'Develop cross-platform mobile applications with Flutter.', requirements: ['1+ year Flutter/Dart', 'Firebase', 'State management', 'App Store deployment'] },
      { title: 'UI/UX Designer', department: 'Design', type: 'Full-time', location: 'Ranipet / Remote', desc: 'Create stunning user interfaces and experiences in Figma.', requirements: ['Proficiency in Figma', 'Strong portfolio', 'Mobile & web design', 'User research'] },
    ])
    console.log('💼 Careers seeded')

    console.log('\n✅ Database seeded successfully!')
    console.log(`📧 Admin email: ${process.env.ADMIN_EMAIL || 'admin@redmoontechnology.com'}`)
    console.log(`🔑 Admin password: ${process.env.ADMIN_PASSWORD || 'RedMoon@2024'}`)
    process.exit(0)
  } catch (err) {
    console.error('❌ Seed failed:', err)
    process.exit(1)
  }
}

seed()
