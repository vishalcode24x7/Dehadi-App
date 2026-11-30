import { formatCurrency } from './formatCurrency'

export function formatSitePending(pending, t) {
  if (pending === null || pending === undefined) return '—'
  if (pending < 0) {
    return `${t('sites.extraReceived')} · ${formatCurrency(Math.abs(pending))}`
  }
  return formatCurrency(pending)
}
