import nodemailer from 'nodemailer'

const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  })
}

const getNotifyRecipients = () => {
  return [...new Set([
    process.env.NOTIFY_EMAIL,
    process.env.EMAIL_USER,
  ].filter(Boolean))]
}

export const sendContactNotification = async ({ name, email, phone, company, service, message }) => {
  const transporter = createTransporter()
  const recipients = getNotifyRecipients()
  const customerEmail = email?.trim()

  // Email to company
  await transporter.sendMail({
    from: `"Red Moon Website" <${process.env.EMAIL_USER}>`,
    to: recipients,
    replyTo: customerEmail || undefined,
    subject: `New Enquiry from ${name} — ${service || 'General'}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #ffffff; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #ff0000, #8b0000); padding: 24px 32px;">
          <h2 style="margin: 0; color: white; font-size: 20px;">New Website Enquiry</h2>
        </div>
        <div style="padding: 32px;">
          <table style="width: 100%; border-collapse: collapse;">
            ${[['Name', name], ['Email', customerEmail || 'Not provided'], ['Phone', phone || '—'], ['Company', company || '—'], ['Service', service || '—']].map(([k, v]) => `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.08);">
              <td style="padding: 12px 0; color: rgba(255,255,255,0.4); font-size: 13px; width: 120px;">${k}</td>
              <td style="padding: 12px 0; color: #ffffff; font-size: 13px;">${v}</td>
            </tr>`).join('')}
          </table>
          <div style="margin-top: 24px; padding: 20px; background: rgba(255,255,255,0.04); border-radius: 8px; border: 1px solid rgba(255,255,255,0.08);">
            <p style="color: rgba(255,255,255,0.4); font-size: 12px; margin: 0 0 8px 0;">MESSAGE</p>
            <p style="color: rgba(255,255,255,0.8); font-size: 14px; line-height: 1.6; margin: 0;">${message}</p>
          </div>
          ${customerEmail ? `
          <div style="margin-top: 24px;">
            <a href="mailto:${customerEmail}" style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #ff0000, #8b0000); color: white; text-decoration: none; border-radius: 50px; font-size: 14px;">Reply to ${name}</a>
          </div>` : ''}
        </div>
        <div style="padding: 16px 32px; background: rgba(255,255,255,0.02); text-align: center;">
          <p style="color: rgba(255,255,255,0.2); font-size: 11px; margin: 0;">Red Moon Technology Admin Alert</p>
        </div>
      </div>
    `,
  })

  if (customerEmail) {
    await transporter.sendMail({
      from: `"Red Moon Technology" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject: `We've received your enquiry, ${name.split(' ')[0]}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #ffffff; border-radius: 12px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #ff0000, #8b0000); padding: 32px; text-align: center;">
            <h2 style="margin: 0; color: white; font-size: 22px;">Thank You, ${name.split(' ')[0]}!</h2>
            <p style="color: rgba(255,255,255,0.7); margin: 8px 0 0 0; font-size: 14px;">We'll get back to you within 24 hours</p>
          </div>
          <div style="padding: 32px;">
            <p style="color: rgba(255,255,255,0.7); font-size: 14px; line-height: 1.7;">
              Thank you for reaching out to Red Moon Technology. We've received your enquiry about <strong style="color: #ff4444;">${service || 'our services'}</strong> and our team will review it shortly.
            </p>
            <p style="color: rgba(255,255,255,0.7); font-size: 14px; line-height: 1.7;">
              You can also reach us directly:
            </p>
            <div style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 20px; margin: 16px 0;">
              <p style="margin: 6px 0; color: rgba(255,255,255,0.6); font-size: 13px;">📧 redmoontechnologyofficial@gmail.com</p>
              <p style="margin: 6px 0; color: rgba(255,255,255,0.6); font-size: 13px;">📱 +91 96296 21359</p>
              <p style="margin: 6px 0; color: rgba(255,255,255,0.6); font-size: 13px;">💬 WhatsApp: +91 96296 21359</p>
            </div>
            <a href="https://wa.me/919629621359" style="display: inline-block; padding: 12px 24px; background: #25d366; color: white; text-decoration: none; border-radius: 50px; font-size: 14px; margin-top: 8px;">
              Chat on WhatsApp
            </a>
          </div>
          <div style="padding: 20px 32px; background: rgba(255,255,255,0.02); text-align: center; border-top: 1px solid rgba(255,255,255,0.05);">
            <p style="color: rgba(255,255,255,0.2); font-size: 11px; margin: 0;">
              © ${new Date().getFullYear()} Red Moon Technology | MBT Road, Navalpure, Ranipet, Tamil Nadu
            </p>
          </div>
        </div>
      `,
    })
  }
}

export const sendApplicationConfirmation = async ({ name, email, jobTitle }) => {
  const transporter = createTransporter()
  await transporter.sendMail({
    from: `"Red Moon Technology" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Application Received — ${jobTitle} | Red Moon Technology`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fff; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #ff0000, #8b0000); padding: 32px; text-align: center;">
          <h2 style="margin: 0; color: white;">Application Received!</h2>
        </div>
        <div style="padding: 32px;">
          <p style="color: rgba(255,255,255,0.7); font-size: 14px; line-height: 1.7;">
            Hi ${name.split(' ')[0]}, we've received your application for the <strong style="color: #ff4444;">${jobTitle}</strong> position. Our HR team will review your profile and get back to you within 3–5 business days.
          </p>
        </div>
      </div>
    `,
  })
}
