import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import { sendContactNotification } from '@/lib/email'
import { allowRequest } from '@/lib/rate-limit'

const MAX_BODY_BYTES = 16_384
const RATE_LIMIT = 5
const RATE_WINDOW_MS = 15 * 60 * 1000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const LIMITS = {
  name: 120,
  company: 160,
  email: 254,
  roleOpportunity: 160,
  message: 4000,
} as const

function clientKey(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')
  const parts = forwarded?.split(',').map((part) => part.trim()).filter(Boolean) ?? []
  const ip = request.headers.get('x-real-ip')?.trim() || parts[parts.length - 1] || 'unknown'
  return ip.slice(0, 80)
}

function requiredText(value: unknown, max: number) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > max) return null
  return trimmed
}

function optionalText(value: unknown, max: number) {
  if (value == null || value === '') return ''
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (trimmed.length > max) return null
  return trimmed
}

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Message is too large.' }, { status: 413 })
    }

    if (!allowRequest(`contact:${clientKey(request)}`, RATE_LIMIT, RATE_WINDOW_MS)) {
      return NextResponse.json(
        { error: 'Too many messages. Please try again later.' },
        { status: 429 },
      )
    }

    const body = (await request.json()) as Record<string, unknown>
    const website = typeof body.website === 'string' ? body.website.trim() : ''

    if (website) {
      return NextResponse.json({ success: true })
    }

    const name = requiredText(body.name, LIMITS.name)
    const email = requiredText(body.email, LIMITS.email)
    const message = requiredText(body.message, LIMITS.message)
    const company = optionalText(body.company, LIMITS.company)
    const roleOpportunity = optionalText(body.roleOpportunity, LIMITS.roleOpportunity)

    if (!name || !email || !message || company == null || roleOpportunity == null) {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 })
    }

    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 })
    }

    const payload = await getPayload({ config })

    await payload.create({
      collection: 'contact-submissions',
      overrideAccess: true,
      data: {
        name,
        company,
        email,
        roleOpportunity,
        message,
      },
    })

    try {
      await sendContactNotification({
        name,
        company,
        email,
        roleOpportunity,
        message,
      })
    } catch (emailError) {
      console.error(
        'Contact email failed:',
        emailError instanceof Error ? emailError.message : 'unknown',
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Contact form error:', error instanceof Error ? error.message : 'unknown')
    return NextResponse.json({ error: 'Unable to send message.' }, { status: 500 })
  }
}
