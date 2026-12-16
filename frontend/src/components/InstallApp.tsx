import { useEffect, useState } from 'react'

/** Chrome/Edge/Android fire this when the app can be installed. */
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const IOS_TIP_KEY = 'job-tracker:ios-install-tip-dismissed'

function isStandalone(): boolean {
  const nav = window.navigator as Navigator & { standalone?: boolean }
  return nav.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true
}

function isIosSafari(): boolean {
  const ua = window.navigator.userAgent
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)
}

function tipDismissed(): boolean {
  try {
    return window.localStorage.getItem(IOS_TIP_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * "Install app" button where the browser supports it, and a short
 * "Share → Add to Home Screen" tip on iPhone Safari, which has no install prompt.
 * Shows nothing once the app is already installed.
 */
export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null)
  const [showIosTip, setShowIosTip] = useState(() => !isStandalone() && isIosSafari() && !tipDismissed())

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setPrompt(e as InstallPromptEvent)
    }
    const onInstalled = () => setPrompt(null)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (prompt) {
    return (
      <button
        onClick={async () => {
          await prompt.prompt()
          await prompt.userChoice
          setPrompt(null)
        }}
        className="rounded-lg border border-emerald-700 bg-white px-3 py-1.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50"
      >
        Install app
      </button>
    )
  }

  if (showIosTip) {
    return (
      <p role="note" className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
        <span>
          Use it like an app: tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.
        </span>
        <button
          aria-label="Hide tip"
          onClick={() => {
            try {
              window.localStorage.setItem(IOS_TIP_KEY, '1')
            } catch {
              // private mode: the tip just shows again next time
            }
            setShowIosTip(false)
          }}
          className="ml-auto text-emerald-800 hover:text-emerald-950"
        >
          ✕
        </button>
      </p>
    )
  }

  return null
}
