import type { CollectionConfig } from 'payload'

/** 12 hours. Payload's default is 2 hours; a month-long admin cookie is too long if it is stolen. */
const TOKEN_EXPIRATION_SECONDS = 60 * 60 * 12

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    tokenExpiration: TOKEN_EXPIRATION_SECONDS,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    removeTokenFromResponses: true,
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  fields: [],
}
