import { useState } from 'react'
import { shareUrl } from '../lib/share'

const TEXT = 'I track my internship and job applications here. It is free for students:'

/** "Share with a friend": the phone share sheet where there is one, otherwise copy the link. */
export function ShareApp() {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)

  async function share() {
    const url = shareUrl()
    setFailed(false)
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Job Application Tracker', text: TEXT, url })
        return
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return // closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(`${TEXT} ${url}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 3000)
    } catch {
      setFailed(true)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
      <span>Know someone job hunting?</span>
      <button
        onClick={share}
        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-medium text-stone-800 hover:bg-stone-100"
      >
        Share with a friend
      </button>
      <span role="status" className="text-emerald-700">
        {copied ? 'Link copied. Paste it to a friend.' : ''}
      </span>
      {failed && <span className="text-stone-500">Send them {shareUrl()}</span>}
    </div>
  )
}
