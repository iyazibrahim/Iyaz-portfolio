import nodemailer from 'nodemailer'

function headerSafe(value: string) {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

type ContactEmailInput = {
  name: string
  company?: string
  email: string
  roleOpportunity?: string
  message: string
}

export async function sendContactNotification(input: ContactEmailInput) {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || 587)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM || user
  const to = process.env.CONTACT_NOTIFY_EMAIL

  if (!host || !user || !pass || !from || !to) {
    console.warn('SMTP not configured; skipping contact email notification.')
    return
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })

  const name = headerSafe(input.name)
  const email = headerSafe(input.email)
  const lines = [
    `Name: ${name}`,
    `Company: ${headerSafe(input.company || '') || '—'}`,
    `Email: ${email}`,
    `Role / opportunity: ${headerSafe(input.roleOpportunity || '') || '—'}`,
    '',
    input.message,
  ]

  await transporter.sendMail({
    from,
    to,
    replyTo: email,
    subject: `Resume site inquiry from ${name}`,
    text: lines.join('\n'),
  })
}
