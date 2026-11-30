const Site = require('../models/Site.model')
const SitePayment = require('../models/SitePayment.model')
const ApiError = require('../utils/ApiError')

const SITE_PAYMENT_DELETE_ERROR =
  'Is site par paise darj hain, pehle unhe hatao ya site ko Completed mark karo'

function computeSiteTotals(site, payments) {
  const totalReceived = payments.reduce(
    (total, payment) => total + Number(payment.amount),
    0,
  )

  return {
    totalReceived,
    pending:
      site.agreedAmount === undefined || site.agreedAmount === null
        ? null
        : Number(site.agreedAmount) - totalReceived,
  }
}

function attachSiteTotals(site, payments) {
  return { ...site.toJSON(), ...computeSiteTotals(site, payments) }
}

function groupPaymentsBySite(payments) {
  return payments.reduce((grouped, payment) => {
    const siteId = String(payment.siteId)
    if (!grouped.has(siteId)) grouped.set(siteId, [])
    grouped.get(siteId).push(payment)
    return grouped
  }, new Map())
}

async function getSiteForContractor(contractorId, siteId) {
  const site = await Site.findOne({ _id: siteId, contractorId })
  if (!site) throw new ApiError(404, 'Site not found')
  return site
}

async function getPaymentsForSites(contractorId, sites) {
  if (!sites.length) return new Map()
  const payments = await SitePayment.find({
    contractorId,
    siteId: { $in: sites.map((site) => site._id) },
  })
  return groupPaymentsBySite(payments)
}

function throwOnDuplicateSiteName(error) {
  if (
    error.code === 11000 &&
    error.keyPattern?.contractorId &&
    error.keyPattern?.name
  ) {
    throw new ApiError(409, 'A site with this name already exists')
  }
  throw error
}

async function listSites(contractorId, status) {
  const filter = { contractorId }
  if (status) filter.status = status

  const sites = await Site.find(filter).sort({ createdAt: -1 })
  const paymentsBySite = await getPaymentsForSites(contractorId, sites)
  return sites.map((site) =>
    attachSiteTotals(site, paymentsBySite.get(String(site._id)) || []),
  )
}

async function getSitesSummary(contractorId) {
  const sites = await Site.find({ contractorId })
  const paymentsBySite = await getPaymentsForSites(contractorId, sites)
  const sitesWithTotals = sites.map((site) =>
    attachSiteTotals(site, paymentsBySite.get(String(site._id)) || []),
  )

  return sitesWithTotals.reduce(
    (summary, site) => {
      if (site.agreedAmount !== undefined && site.agreedAmount !== null) {
        summary.totalAgreed += Number(site.agreedAmount)
      }
      summary.totalReceived += site.totalReceived
      if (site.pending !== null) summary.totalPending += site.pending
      if (site.status === 'active') summary.activeSitesCount += 1
      return summary
    },
    {
      totalAgreed: 0,
      totalReceived: 0,
      totalPending: 0,
      activeSitesCount: 0,
    },
  )
}

async function getSite(contractorId, siteId) {
  const site = await getSiteForContractor(contractorId, siteId)
  const payments = await SitePayment.find({ siteId, contractorId })
  return attachSiteTotals(site, payments)
}

async function createSite(contractorId, input) {
  try {
    const site = await Site.create({ ...input, contractorId })
    return attachSiteTotals(site, [])
  } catch (error) {
    throwOnDuplicateSiteName(error)
  }
}

async function updateSite(contractorId, siteId, input) {
  const site = await getSiteForContractor(contractorId, siteId)
  Object.assign(site, input)
  try {
    await site.save()
  } catch (error) {
    throwOnDuplicateSiteName(error)
  }
  const payments = await SitePayment.find({ siteId, contractorId })
  return attachSiteTotals(site, payments)
}

async function deleteSite(contractorId, siteId) {
  const site = await getSiteForContractor(contractorId, siteId)
  const hasPayments = await SitePayment.exists({ siteId, contractorId })
  if (hasPayments) throw new ApiError(409, SITE_PAYMENT_DELETE_ERROR)

  await Site.deleteOne({ _id: site._id, contractorId })
  return { deleted: true }
}

async function listSitePayments(contractorId, siteId, dateRange) {
  await getSiteForContractor(contractorId, siteId)
  const filter = { siteId, contractorId }
  if (dateRange.from || dateRange.to) {
    filter.date = {}
    if (dateRange.from) filter.date.$gte = dateRange.from
    if (dateRange.to) filter.date.$lte = dateRange.to
  }
  return SitePayment.find(filter).sort({ date: -1, createdAt: -1 })
}

async function createSitePayment(contractorId, siteId, input) {
  await getSiteForContractor(contractorId, siteId)
  return SitePayment.create({ ...input, siteId, contractorId })
}

async function deleteSitePayment(contractorId, siteId, paymentId) {
  await getSiteForContractor(contractorId, siteId)
  const payment = await SitePayment.findOneAndDelete({
    _id: paymentId,
    siteId,
    contractorId,
  })
  if (!payment) throw new ApiError(404, 'Site payment not found')
  return { deleted: true }
}

module.exports = {
  computeSiteTotals,
  listSites,
  getSitesSummary,
  getSite,
  createSite,
  updateSite,
  deleteSite,
  listSitePayments,
  createSitePayment,
  deleteSitePayment,
}
