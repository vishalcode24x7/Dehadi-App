import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../../hooks/useLanguage'
import { useSites } from '../../../hooks/useSites'
import { formatCurrency } from '../../../utils/formatCurrency'
import { formatSitePending } from '../../../utils/formatSitePending'

const filters = ['all', 'active', 'completed']

function Sites() {
  const [filter, setFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [clientName, setClientName] = useState('')
  const [agreedAmount, setAgreedAmount] = useState('')
  const [note, setNote] = useState('')
  const [validationError, setValidationError] = useState('')
  const {
    sites,
    summary,
    loading,
    error,
    toast,
    clearToast,
    loadSites,
    createSite,
  } = useSites()
  const { t } = useLanguage()

  useEffect(() => {
    loadSites(filter)
  }, [filter, loadSites])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(clearToast, 2500)
    return () => window.clearTimeout(timeout)
  }, [toast, clearToast])

  const submit = async (event) => {
    event.preventDefault()
    setValidationError('')
    if (!name.trim()) {
      setValidationError(t('sites.nameRequired'))
      return
    }

    const input = {
      name: name.trim(),
      location: location.trim(),
      clientName: clientName.trim(),
      note: note.trim(),
    }
    if (agreedAmount !== '') {
      const amount = Number(agreedAmount)
      if (!Number.isFinite(amount) || amount < 0) {
        setValidationError(t('sites.agreedAmountInvalid'))
        return
      }
      input.agreedAmount = amount
    }

    try {
      await createSite(input)
      setName('')
      setLocation('')
      setClientName('')
      setAgreedAmount('')
      setNote('')
      setShowForm(false)
      await loadSites(filter)
    } catch {
      return
    }
  }

  return (
    <main className="mx-auto w-full max-w-lg px-3 pb-20 pt-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h1 className="min-w-0 text-xl font-bold">{t('sites.title')}</h1>
        <button
          type="button"
          onClick={() => {
            setValidationError('')
            setShowForm((current) => !current)
          }}
          className="min-h-11 shrink-0 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white"
        >
          {t('sites.newSite')}
        </button>
      </div>

      <section
        aria-label={t('sites.summaryTitle')}
        className="mb-4 grid grid-cols-3 gap-1.5"
      >
        <article className="min-w-0 rounded-lg border border-slate-200 bg-white p-2">
          <p className="break-words text-xs text-slate-600">
            {t('sites.totalAgreed')}
          </p>
          <p className="mt-1 break-words text-sm font-bold">
            {formatCurrency(summary?.totalAgreed || 0)}
          </p>
        </article>
        <article className="min-w-0 rounded-lg border border-slate-200 bg-white p-2">
          <p className="break-words text-xs text-slate-600">
            {t('sites.totalReceived')}
          </p>
          <p className="mt-1 break-words text-sm font-bold">
            {formatCurrency(summary?.totalReceived || 0)}
          </p>
        </article>
        <article className="min-w-0 rounded-lg border border-slate-200 bg-white p-2">
          <p className="break-words text-xs text-slate-600">
            {t('sites.totalPending')}
          </p>
          <p className="mt-1 break-words text-sm font-bold">
            {formatSitePending(summary?.totalPending, t)}
          </p>
        </article>
      </section>

      <div className="mb-4 grid grid-cols-3 gap-2">
        {filters.map((filterValue) => (
          <button
            key={filterValue}
            type="button"
            aria-pressed={filter === filterValue}
            onClick={() => setFilter(filterValue)}
            className={`min-h-11 rounded-lg border px-2 text-sm font-medium ${
              filter === filterValue
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 bg-white'
            }`}
          >
            {t(`sites.filters.${filterValue}`)}
          </button>
        ))}
      </div>

      {toast && (
        <div
          role="status"
          className="mb-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2.5 text-sm"
        >
          {t(toast)}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={submit}
          className="mb-4 space-y-3 rounded-xl border border-slate-200 bg-white p-3"
        >
          <label className="block text-sm font-medium">
            {t('sites.name')}
            <input
              type="text"
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3"
            />
          </label>
          <label className="block text-sm font-medium">
            {t('sites.location')}
            <input
              type="text"
              maxLength={150}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3"
            />
          </label>
          <label className="block text-sm font-medium">
            {t('sites.clientName')}
            <input
              type="text"
              maxLength={80}
              value={clientName}
              onChange={(event) => setClientName(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3"
            />
          </label>
          <label className="block text-sm font-medium">
            {t('sites.agreedAmount')}
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={agreedAmount}
              onChange={(event) => setAgreedAmount(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3"
            />
          </label>
          <label className="block text-sm font-medium">
            {t('sites.note')}
            <input
              type="text"
              maxLength={200}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3"
            />
          </label>
          {(validationError || error) && (
            <p className="text-sm text-red-700" role="alert">
              {validationError || t(error)}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-11 rounded-lg border border-slate-300 text-sm"
            >
              {t('sites.cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="min-h-11 rounded-lg bg-slate-900 text-sm font-medium text-white disabled:opacity-60"
            >
              {t('sites.save')}
            </button>
          </div>
        </form>
      )}

      {error && !showForm && (
        <p className="mb-3 text-sm text-red-700" role="alert">
          {t(error)}
        </p>
      )}
      {loading && <p className="mb-3 text-sm">{t('auth.loading')}</p>}
      {!loading && sites.length === 0 && (
        <p className="rounded-lg border bg-white p-3 text-center text-sm">
          {t('sites.empty')}
        </p>
      )}

      <div className="space-y-2">
        {sites.map((site) => (
          <Link
            key={site._id}
            to={`/contractor/sites/${site._id}`}
            className="block min-w-0 rounded-xl border border-slate-200 bg-white p-3"
          >
            <div className="flex min-w-0 items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="break-words font-semibold">{site.name}</h2>
                {site.location && (
                  <p className="break-words text-sm text-slate-600">
                    {site.location}
                  </p>
                )}
                {site.clientName && (
                  <p className="mt-0.5 break-words text-xs text-slate-600">
                    {t('sites.clientName')}: {site.clientName}
                  </p>
                )}
              </div>
              <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold">
                {t(`sites.status.${site.status}`)}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-2">
              <div className="min-w-0">
                <p className="text-[11px] text-slate-600">
                  {t('sites.agreedAmount')}
                </p>
                <p className="break-words text-xs font-semibold">
                  {site.agreedAmount === undefined ||
                  site.agreedAmount === null
                    ? '—'
                    : formatCurrency(site.agreedAmount)}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-600">
                  {t('sites.totalReceived')}
                </p>
                <p className="break-words text-xs font-semibold">
                  {formatCurrency(site.totalReceived)}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-600">
                  {t('sites.pending')}
                </p>
                <p className="break-words text-xs font-semibold">
                  {formatSitePending(site.pending, t)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}

export default Sites
