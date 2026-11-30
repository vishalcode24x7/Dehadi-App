const asyncHandler = require('../utils/asyncHandler')
const sitesService = require('../services/sites.service')

const list = asyncHandler(async (req, res) => {
  const sites = await sitesService.listSites(
    req.user._id,
    req.validatedQuery.status,
  )
  res.json({ success: true, data: sites })
})

const summary = asyncHandler(async (req, res) => {
  const totals = await sitesService.getSitesSummary(req.user._id)
  res.json({ success: true, data: totals })
})

const get = asyncHandler(async (req, res) => {
  const site = await sitesService.getSite(req.user._id, req.params.id)
  res.json({ success: true, data: site })
})

const create = asyncHandler(async (req, res) => {
  const site = await sitesService.createSite(req.user._id, req.body)
  res.status(201).json({ success: true, data: site })
})

const update = asyncHandler(async (req, res) => {
  const site = await sitesService.updateSite(
    req.user._id,
    req.params.id,
    req.body,
  )
  res.json({ success: true, data: site })
})

const remove = asyncHandler(async (req, res) => {
  const result = await sitesService.deleteSite(req.user._id, req.params.id)
  res.json({ success: true, data: result })
})

const listPayments = asyncHandler(async (req, res) => {
  const payments = await sitesService.listSitePayments(
    req.user._id,
    req.params.id,
    req.validatedQuery,
  )
  res.json({ success: true, data: payments })
})

const createPayment = asyncHandler(async (req, res) => {
  const payment = await sitesService.createSitePayment(
    req.user._id,
    req.params.id,
    req.body,
  )
  res.status(201).json({ success: true, data: payment })
})

const deletePayment = asyncHandler(async (req, res) => {
  const result = await sitesService.deleteSitePayment(
    req.user._id,
    req.params.id,
    req.params.paymentId,
  )
  res.json({ success: true, data: result })
})

module.exports = {
  list,
  summary,
  get,
  create,
  update,
  remove,
  listPayments,
  createPayment,
  deletePayment,
}
