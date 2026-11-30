import axiosClient from './axiosClient'

export async function getSites(params = {}) {
  const response = await axiosClient.get('/sites', { params })
  return { data: response.data.data }
}

export async function getSitesSummary() {
  const response = await axiosClient.get('/sites/summary')
  return { data: response.data.data }
}

export async function getSite(id) {
  const response = await axiosClient.get(`/sites/${id}`)
  return { data: response.data.data }
}

export async function createSite(input) {
  const response = await axiosClient.post('/sites', input)
  return { data: response.data.data }
}

export async function updateSite(id, input) {
  const response = await axiosClient.put(`/sites/${id}`, input)
  return { data: response.data.data }
}

export async function deleteSite(id) {
  const response = await axiosClient.delete(`/sites/${id}`)
  return { data: response.data.data }
}

export async function getSitePayments(id, params = {}) {
  const response = await axiosClient.get(`/sites/${id}/payments`, { params })
  return { data: response.data.data }
}

export async function createSitePayment(id, input) {
  const response = await axiosClient.post(`/sites/${id}/payments`, input)
  return { data: response.data.data }
}

export async function deleteSitePayment(id, paymentId) {
  const response = await axiosClient.delete(
    `/sites/${id}/payments/${paymentId}`,
  )
  return { data: response.data.data }
}
