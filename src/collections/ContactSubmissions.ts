import type { CollectionConfig } from 'payload'

export const ContactSubmissions: CollectionConfig = {
  slug: 'contact-submissions',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'company', 'email', 'createdAt'],
  },
  access: {
    // Public writes go through /api/contact, which uses the local API.
    // Leaving create open here also exposes POST /api/contact-submissions,
    // which skips the honeypot, length checks, and rate limit.
    create: ({ req }) => Boolean(req.user),
    read: ({ req }) => Boolean(req.user),
    update: () => false,
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 120,
    },
    {
      name: 'company',
      type: 'text',
      maxLength: 160,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'roleOpportunity',
      type: 'text',
      label: 'Role or opportunity',
      maxLength: 160,
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
      maxLength: 4000,
    },
  ],
}
