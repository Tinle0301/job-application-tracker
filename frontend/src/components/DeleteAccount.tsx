import { useState } from 'react'
import type { TrackerApi } from '@backend/services/api'

interface Props {
  api: TrackerApi
  /** Called after the account is gone, to sign out and show the sign-in screen. */
  onDeleted: () => void
}

/** "Delete my account" with a confirm step: removes the account and every job in it. */
export function DeleteAccount({ api, onDeleted }: Props) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="text-sm text-stone-500 underline hover:text-rose-700">
        Delete my account
      </button>
    )
  }

  async function confirm() {
    setBusy(true)
    setError(null)
    const res = await api.deleteAccount()
    setBusy(false)
    if (res.error) setError(res.error.message)
    else onDeleted()
  }

  return (
    <div
      role="group"
      aria-label="Delete account"
      className="space-y-2 rounded-lg border border-rose-200 bg-rose-50 p-3"
    >
      <p className="text-sm text-rose-800">
        This permanently deletes your account and every job, note and email record in it. It can&apos;t be undone.
      </p>
      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          onClick={confirm}
          disabled={busy}
          className="rounded-lg bg-rose-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-800 disabled:opacity-60"
        >
          {busy ? 'Deleting…' : 'Delete forever'}
        </button>
        <button
          onClick={() => setOpen(false)}
          disabled={busy}
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
