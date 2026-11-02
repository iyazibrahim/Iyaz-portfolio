import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=15552000; includeSubDomains' },
]

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    // Self-hosted behind a reverse proxy: the Next.js image optimizer's
    // internal self-fetch to its own public domain fails (returns 400) for
    // Payload media served from /api/media/file/*. Serving images directly
    // (unoptimized) avoids the /_next/image round-trip and is fine for a
    // low-traffic portfolio. Media files are already reasonably sized.
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}

export default withPayload(nextConfig)
