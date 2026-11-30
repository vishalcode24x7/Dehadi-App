import { useCallback } from 'react'
import * as sitesApi from '../api/sites.api'
import { useSitesStore } from '../state/sites.store'
import { useUiStore } from '../state/ui.store'

function getErrorKey(error) {
  if (error.response?.status === 404) return 'sites.notFound'
  if (error.response?.status === 409) return 'sites.duplicateName'
  return 'sites.error'
}

export function useSites() {
  const sites = useSitesStore((state) => state.sites)
  const summary = useSitesStore((state) => state.summary)
  const site = useSitesStore((state) => state.site)
  const payments = useSitesStore((state) => state.payments)
  const loading = useSitesStore((state) => state.loading)
  const error = useSitesStore((state) => state.error)
  const setSites = useSitesStore((state) => state.setSites)
  const setSummary = useSitesStore((state) => state.setSummary)
  const setSite = useSitesStore((state) => state.setSite)
  const setPayments = useSitesStore((state) => state.setPayments)
  const setLoading = useSitesStore((state) => state.setLoading)
  const setError = useSitesStore((state) => state.setError)
  const setToast = useUiStore((state) => state.setToast)
  const toast = useUiStore((state) => state.toast)
  const clearToast = useCallback(() => setToast(''), [setToast])

  const loadSites = useCallback(async (status = 'all') => {
    setLoading(true)
    setError('')
    try {
      const params = status === 'all' ? {} : { status }
      const [sitesResult, summaryResult] = await Promise.all([
        sitesApi.getSites(params),
        sitesApi.getSitesSummary(),
      ])
      setSites(sitesResult.data)
      setSummary(summaryResult.data)
    } catch (requestError) {
      setError(getErrorKey(requestError))
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading, setSites, setSummary])

  const loadSummary = useCallback(async () => {
    setError('')
    try {
      const result = await sitesApi.getSitesSummary()
      setSummary(result.data)
    } catch (requestError) {
      setError(getErrorKey(requestError))
    }
  }, [setError, setSummary])

  const loadSite = useCallback(async (siteId) => {
    setLoading(true)
    setError('')
    setSite(null)
    setPayments([])
    try {
      const [siteResult, paymentsResult] = await Promise.all([
        sitesApi.getSite(siteId),
        sitesApi.getSitePayments(siteId),
      ])
      setSite(siteResult.data)
      setPayments(paymentsResult.data)
    } catch (requestError) {
      setError(getErrorKey(requestError))
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading, setPayments, setSite])

  const refreshSiteTotals = useCallback(async (siteId) => {
    const [siteResult, paymentsResult, summaryResult] = await Promise.all([
      sitesApi.getSite(siteId),
      sitesApi.getSitePayments(siteId),
      sitesApi.getSitesSummary(),
    ])
    setSite(siteResult.data)
    setPayments(paymentsResult.data)
    setSummary(summaryResult.data)
    setSites((currentSites) =>
      currentSites.map((currentSite) =>
        currentSite._id === siteId ? siteResult.data : currentSite,
      ),
    )
  }, [setPayments, setSite, setSites, setSummary])

  const createSite = async (input) => {
    setLoading(true)
    setError('')
    try {
      const result = await sitesApi.createSite(input)
      setToast('sites.saved')
      return result.data
    } catch (requestError) {
      const errorKey = getErrorKey(requestError)
      setError(errorKey)
      setToast(errorKey)
      throw requestError
    } finally {
      setLoading(false)
    }
  }

  const updateSite = async (siteId, input) => {
    setLoading(true)
    setError('')
    try {
      const result = await sitesApi.updateSite(siteId, input)
      setSite(result.data)
      setSites((currentSites) =>
        currentSites.map((currentSite) =>
          currentSite._id === siteId ? result.data : currentSite,
        ),
      )
      const summaryResult = await sitesApi.getSitesSummary()
      setSummary(summaryResult.data)
      setToast('sites.updated')
      return result.data
    } catch (requestError) {
      const errorKey = getErrorKey(requestError)
      setError(errorKey)
      setToast(errorKey)
      throw requestError
    } finally {
      setLoading(false)
    }
  }

  const createPayment = async (siteId, input) => {
    setLoading(true)
    setError('')
    try {
      const result = await sitesApi.createSitePayment(siteId, input)
      await refreshSiteTotals(siteId)
      setToast('sites.paymentSaved')
      return result.data
    } catch (requestError) {
      const errorKey = getErrorKey(requestError)
      setError(errorKey)
      setToast(errorKey)
      throw requestError
    } finally {
      setLoading(false)
    }
  }

  const deletePayment = async (siteId, paymentId) => {
    setLoading(true)
    setError('')
    try {
      await sitesApi.deleteSitePayment(siteId, paymentId)
      await refreshSiteTotals(siteId)
      setToast('sites.paymentDeleted')
    } catch (requestError) {
      const errorKey = getErrorKey(requestError)
      setError(errorKey)
      setToast(errorKey)
      throw requestError
    } finally {
      setLoading(false)
    }
  }

  return {
    sites,
    summary,
    site,
    payments,
    loading,
    error,
    toast,
    clearToast,
    loadSites,
    loadSummary,
    loadSite,
    createSite,
    updateSite,
    createPayment,
    deletePayment,
  }
}
