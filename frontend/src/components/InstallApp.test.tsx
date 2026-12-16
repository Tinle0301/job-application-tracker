import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { InstallApp } from './InstallApp'

const realUA = window.navigator.userAgent

function setUserAgent(ua: string) {
  Object.defineProperty(window.navigator, 'userAgent', { value: ua, configurable: true })
}

afterEach(() => {
  setUserAgent(realUA)
  window.localStorage.clear()
})

describe('InstallApp', () => {
  it('shows nothing until the browser offers an install', () => {
    const { container } = render(<InstallApp />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows Install app when the browser offers it, and opens the prompt', async () => {
    render(<InstallApp />)
    const prompt = vi.fn().mockResolvedValue(undefined)
    const event = Object.assign(new Event('beforeinstallprompt'), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    })
    act(() => {
      window.dispatchEvent(event)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Install app' }))
    await vi.waitFor(() => expect(prompt).toHaveBeenCalled())
    await vi.waitFor(() => expect(screen.queryByRole('button', { name: 'Install app' })).not.toBeInTheDocument())
  })

  it('shows the Add to Home Screen tip on iPhone Safari until hidden', () => {
    setUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    )
    const { unmount } = render(<InstallApp />)
    expect(screen.getByRole('note')).toHaveTextContent('Add to Home Screen')
    fireEvent.click(screen.getByRole('button', { name: 'Hide tip' }))
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
    unmount()
    render(<InstallApp />)
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })
})
