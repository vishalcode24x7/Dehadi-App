const express = require('express')
const auth = require('../middlewares/auth')
const requireRole = require('../middlewares/requireRole')
const validate = require('../middlewares/validate')
const ApiError = require('../utils/ApiError')
const controller = require('../controllers/sites.controller')
const {
  createSiteSchema,
  updateSiteSchema,
  listSitesQuerySchema,
  siteIdParamsSchema,
  sitePaymentParamsSchema,
  sitePaymentsQuerySchema,
  createSitePaymentSchema,
} = require('../validators/sites.validator')

const router = express.Router()

function validateSource(schema, source, validatedProperty = source) {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      next(new ApiError(400, result.error.issues[0]?.message || 'Invalid data'))
      return
    }
    req[validatedProperty] = result.data
    next()
  }
}

const validateSiteId = validateSource(
  siteIdParamsSchema,
  'params',
  'validatedParams',
)
const validateSitePaymentIds = validateSource(
  sitePaymentParamsSchema,
  'params',
  'validatedParams',
)
const validateListQuery = validateSource(
  listSitesQuerySchema,
  'query',
  'validatedQuery',
)
const validatePaymentsQuery = validateSource(
  sitePaymentsQuerySchema,
  'query',
  'validatedQuery',
)

router.use(auth, requireRole('contractor'))

router.get('/summary', controller.summary)
router.get('/', validateListQuery, controller.list)
router.post('/', validate(createSiteSchema), controller.create)
router.get(
  '/:id/payments',
  validateSiteId,
  validatePaymentsQuery,
  controller.listPayments,
)
router.post(
  '/:id/payments',
  validateSiteId,
  validate(createSitePaymentSchema),
  controller.createPayment,
)
router.delete(
  '/:id/payments/:paymentId',
  validateSitePaymentIds,
  controller.deletePayment,
)
router.get('/:id', validateSiteId, controller.get)
router.put('/:id', validateSiteId, validate(updateSiteSchema), controller.update)
router.delete('/:id', validateSiteId, controller.remove)

module.exports = router
