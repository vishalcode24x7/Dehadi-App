import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ConfirmModal from '../../components/ConfirmModal'
import { useLanguage } from '../../../hooks/useLanguage'
import { useSites } from '../../../hooks/useSites'
import { formatCurrency } from '../../../utils/formatCurrency'
import { formatDate } from '../../../utils/formatDate'
import { formatSitePending } from '../../../utils/formatSitePending'

function getToday() {
  const now = new Date()
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
}

function SiteDetail() {
  const { id } = useParams()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [clientName, setClientName] = useState('')
  const [agreedAmount, setAgreedAmount] = useState('')
  const [note, setNote] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(getToday)
  const [paymentNote, setPaymentNote] = useState('')
  const [validationError, setValidationError] = useState('')
  const [deletePaymentId, setDeletePaymentId] = useState(null)
  const {
    site,
    payments,
    loading,
    error,
    toast,
    clearToast,
    loadSite,
    updateSite,
    createPayment,
    deletePayment,
  } = useSites()
  const { t } = useLanguage()

  useEffect(() => {
    loadSite(id)
  }, [id, loadSite])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(clearToast, 2500)
    return () => window.clearTimeout(timeout)
  }, [toast, clearToast])

  const beginEdit = () => {
    setName(site.name)
    setLocation(site.location || '')
    setClientName(site.clientName || '')
    setAgreedAmount(
      site.agreedAmount === undefined || site.agreedAmount === null
        ? ''
        : String(site.agreedAmount),
    )
    setNote(site.note || '')
    setValidationError('')
    setEditing(true)
  }

  const submitEdit = async (event) => {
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
      const numericAmount = Number(agreedAmount)
      if (!Number.isFinite(numericAmount) || numericAmount < 0) {
        setValidationError(t('sites.agreedAmountInvalid'))
        return
      }
      input.agreedAmount = numericAmount
    }

    try {
      await updateSite(id, input)
      setEditing(false)
    } catch {
      return
    }
  }

  const submitPayment = async (event) => {
    event.preventDefault()
    setValidationError('')
    const numericAmount = Number(amount)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setValidationError(t('sites.paymentAmountInvalid'))
      return
    }
    if (!date) {
      setValidationError(t('sites.dateRequired'))
      return
    }

    try {
      await createPayment(id, {
        amount: numericAmount,
        date,
        note: paymentNote.trim(),
      })
      setAmount('')
      setDate(getToday())
      setPaymentNote('')
    } catch {
      return
    }
  }

  const toggleStatus = async () => {
    try {
      await updateSite(id, {
        status: site.status === 'active' ? 'completed' : 'active',
      })
    } catch {
      return
    }
  }

  if (loading && !site) {
    return (
      <main className="mx-auto w-full max-w-lg px-3 pb-20 pt-4">
        <p>{t('auth.loading')}</p>
      </main>
    )
  }

  if (!site) {
    return (
      <main className="mx-auto w-full max-w-lg px-3 pb-20 pt-4">
        {error && (
          <p className="text-sm text-red-700" role="alert">
            {t(error)}
          </p>
        )}
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-lg px-3 pb-20 pt-4">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="break-words text-xl font-bold">{site.name}</h1>
          <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold">
            {t(`sites.status.${site.status}`)}
          </span>
        </div>
        <button
          type="button"
          onClick={beginEdit}
          className="min-h-11 shrink-0 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium"
        >
          {t('sites.edit')}
        </button>
      </div>

      {(site.location || site.clientName || site.note) && (
        <section className="mb-3 space-y-1 rounded-xl border border-slate-200 bg-white p-3 text-sm">
          {site.location && (
            <p className="break-words">
              <span className="font-medium">{t('sites.location')}:</span>{' '}
              {site.location}
            </p>
          )}
          {site.clientName && (
            <p className="break-words">
              <span className="font-medium">{t('sites.clientName')}:</span>{' '}
              {site.clientName}
            </p>
          )}
          {site.note && (
            <p className="break-words">
              <span className="font-medium">{t('sites.note')}:</span> {site.note}
            </p>
          )}
        </section>
      )}

      <section className="mb-4 grid grid-cols-3 gap-1.5">
        <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-2">
          <p className="break-words text-xs text-slate-600">
            {t('sites.agreedAmount')}
          </p>
          <p className="mt-1 break-words text-base font-bold leading-tight">
            {site.agreedAmount === undefined || site.agreedAmount === null
              ? '—'
              : formatCurrency(site.agreedAmount)}
          </p>
        </article>
        <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-2">
          <p className="break-words text-xs text-slate-600">
            {t('sites.totalReceived')}
          </p>
          <p className="mt-1 break-words text-base font-bold leading-tight">
            {formatCurrency(site.totalReceived)}
          </p>
        </article>
        <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-2">
          <p className="break-words text-xs text-slate-600">
            {t('sites.pending')}
          </p>
          <p className="mt-1 break-words text-base font-bold leading-tight">
            {formatSitePending(site.pending, t)}
          </p>
        </article>
      </section>

      {toast && (
        <div
          role="status"
          className="mb-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2.5 text-sm"
        >
          {t(toast)}
        </div>
      )}
      {error && (
        <p className="mb-3 text-sm text-red-700" role="alert">
          {t(error)}
        </p>
      )}

      <button
        type="button"
        onClick={toggleStatus}
        disabled={loading}
        className="mb-4 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium disabled:opacity-60"
      >
        {site.status === 'active'
          ? t('sites.markCompleted')
          : t('sites.markActive')}
      </button>

      {editing && (
        <form
          onSubmit={submitEdit}
          className="mb-4 space-y-3 rounded-xl border border-slate-200 bg-white p-3"
        >
          <h2 className="font-semibold">{t('sites.edit')}</h2>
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
          {validationError && (
            <p className="text-sm text-red-700" role="alert">
              {validationError}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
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

      <form
        onSubmit={submitPayment}
        className="mb-4 space-y-3 rounded-xl border border-slate-200 bg-white p-3"
      >
        <h2 className="font-semibold">{t('sites.paymentReceived')}</h2>
        <label className="block text-sm font-medium">
          {t('sites.amount')}
          <input
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
            className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3"
          />
        </label>
        <label className="block text-sm font-medium">
          {t('sites.date')}
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
            className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3"
          />
        </label>
        <label className="block text-sm font-medium">
          {t('sites.note')}
          <input
            type="text"
            maxLength={200}
            value={paymentNote}
            onChange={(event) => setPaymentNote(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3"
          />
        </label>
        {validationError && (
          <p className="text-sm text-red-700" role="alert">
            {validationError}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="min-h-11 w-full rounded-lg bg-slate-900 px-4 text-sm font-medium text-white disabled:opacity-60"
        >
          {t('sites.savePayment')}
        </button>
      </form>

      <section>
        <h2 className="mb-2 text-lg font-semibold">
          {t('sites.paymentHistory')}
        </h2>
        {!loading && payments.length === 0 && (
          <p className="rounded-lg border bg-white p-3 text-center text-sm">
            {t('sites.emptyPayments')}
          </p>
        )}
        <div className="space-y-2">
          {payments.map((payment) => (
            <article
              key={payment._id}
              className="flex min-w-0 items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3"
            >
              <div className="min-w-0">
                <p className="break-words font-bold">
                  {formatCurrency(payment.amount)}
                </p>
                <p className="text-sm text-slate-600">
                  {formatDate(payment.date)}
                </p>
                {payment.note && (
                  <p className="mt-1 break-words text-sm">{payment.note}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setDeletePaymentId(payment._id)}
                className="min-h-11 shrink-0 rounded-lg border border-red-300 px-2.5 text-xs text-red-700"
              >
                {t('sites.delete')}
              </button>
            </article>
          ))}
        </div>
      </section>

      <ConfirmModal
        open={Boolean(deletePaymentId)}
        title={t('sites.confirmDeletePayment')}
        confirmLabel={t('sites.delete')}
        cancelLabel={t('sites.cancel')}
        onCancel={() => setDeletePaymentId(null)}
        onConfirm={async () => {
          try {
            await deletePayment(id, deletePaymentId)
          } catch {
            return
          } finally {
            setDeletePaymentId(null)
          }
        }}
      />
    </main>
  )
}

export default SiteDetail
