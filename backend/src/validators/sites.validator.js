const { z } = require('zod')

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid site')

const createSiteSchema = z.object({
  name: z.string().trim().min(1).max(80),
  location: z.string().trim().max(150).optional(),
  clientName: z.string().trim().max(80).optional(),
  agreedAmount: z.number().min(0).optional(),
  note: z.string().trim().max(200).optional(),
})

const updateSiteSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    location: z.string().trim().max(150).optional(),
    clientName: z.string().trim().max(80).optional(),
    agreedAmount: z.number().min(0).optional(),
    status: z.enum(['active', 'completed']).optional(),
    note: z.string().trim().max(200).optional(),
  })
  .strict()

const listSitesQuerySchema = z.object({
  status: z.enum(['active', 'completed']).optional(),
})

const siteIdParamsSchema = z.object({ id: idSchema })
const sitePaymentParamsSchema = z.object({
  id: idSchema,
  paymentId: idSchema,
})

const sitePaymentsQuerySchema = z.object({
  from: dateSchema.optional(),
  to: dateSchema.optional(),
})

const createSitePaymentSchema = z.object({
  amount: z.number().positive(),
  date: dateSchema,
  note: z.string().trim().max(200).optional(),
})

module.exports = {
  createSiteSchema,
  updateSiteSchema,
  listSitesQuerySchema,
  siteIdParamsSchema,
  sitePaymentParamsSchema,
  sitePaymentsQuerySchema,
  createSitePaymentSchema,
}
