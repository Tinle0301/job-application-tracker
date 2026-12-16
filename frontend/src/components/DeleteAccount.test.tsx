import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { TrackerApi } from '@backend/services/api'
import { DeleteAccount } from './DeleteAccount'

function fakeApi(deleteAccount: TrackerApi['deleteAccount']) {
  return { deleteAccount } as TrackerApi
}

describe('DeleteAccount', () => {
  it('asks to confirm, then deletes and signs out', async () => {
    const deleteAccount = vi.fn().mockResolvedValue({ data: null, error: null })
    const onDeleted = vi.fn()
    render(<DeleteAccount api={fakeApi(deleteAccount)} onDeleted={onDeleted} />)
    fireEvent.click(screen.getByRole('button', { name: 'Delete my account' }))
    expect(deleteAccount).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Delete forever' }))
    await waitFor(() => expect(onDeleted).toHaveBeenCalled())
    expect(deleteAccount).toHaveBeenCalledTimes(1)
  })

  it('shows the error and stays signed in when deleting fails', async () => {
    const deleteAccount = vi.fn().mockResolvedValue({
      data: null,
      error: { code: 'SERVER_UNAVAILABLE', message: "Can't reach the server right now." },
    })
    const onDeleted = vi.fn()
    render(<DeleteAccount api={fakeApi(deleteAccount)} onDeleted={onDeleted} />)
    fireEvent.click(screen.getByRole('button', { name: 'Delete my account' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete forever' }))
    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server")
    expect(onDeleted).not.toHaveBeenCalled()
  })

  it('cancel closes the confirm step', () => {
    render(<DeleteAccount api={fakeApi(vi.fn())} onDeleted={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Delete my account' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('button', { name: 'Delete my account' })).toBeInTheDocument()
  })
})
