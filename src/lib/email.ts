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

function envValue(name: string) {
  return process.env[name]?.trim() || ''
}

export async function sendContactNotification(input: ContactEmailInput) {
  const host = envValue('SMTP_HOST')
  const port = Number(envValue('SMTP_PORT') || 587)
  const user = envValue('SMTP_USER')
  // Google displays app passwords as "xxxx xxxx xxxx xxxx". The spaces are not part of the secret.
  const pass = envValue('SMTP_PASS').replace(/\s+/g, '')
  const from = envValue('SMTP_FROM') || user
  const to = envValue('CONTACT_NOTIFY_EMAIL')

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
