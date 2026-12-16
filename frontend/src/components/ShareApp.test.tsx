import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ShareApp } from './ShareApp'
import { shareUrl } from '../lib/share'

const nav = window.navigator as Navigator & { share?: unknown; clipboard?: unknown }

afterEach(() => {
  delete (nav as { share?: unknown }).share
  Object.defineProperty(nav, 'clipboard', { value: undefined, configurable: true })
})

describe('ShareApp', () => {
  it('builds the link from the site address', () => {
    expect(shareUrl('https://tracker.example')).toBe('https://tracker.example/?ref=friend')
  })

  it('opens the share sheet when the device has one', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(nav, 'share', { value: share, configurable: true })
    render(<ShareApp />)
    fireEvent.click(screen.getByRole('button', { name: 'Share with a friend' }))
    await vi.waitFor(() => expect(share).toHaveBeenCalled())
    expect(share.mock.calls[0][0].url).toContain('/?ref=friend')
  })

  it('copies the link when there is no share sheet', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(nav, 'clipboard', { value: { writeText }, configurable: true })
    render(<ShareApp />)
    fireEvent.click(screen.getByRole('button', { name: 'Share with a friend' }))
    expect(await screen.findByText('Link copied. Paste it to a friend.')).toBeInTheDocument()
    expect(writeText.mock.calls[0][0]).toContain('/?ref=friend')
  })
})
