import { describe, expect, it } from 'vitest'
import { emailSyncAllowed, parseEmailList } from '../../services/emailSyncAccess'

describe('email sync invite list', () => {
  it('parses a comma or space separated list, case-insensitive', () => {
    expect(parseEmailList(' Tin@Example.com, b@c.co ;d@e.io ')).toEqual(['tin@example.com', 'b@c.co', 'd@e.io'])
    expect(parseEmailList(undefined)).toEqual([])
  })

  it('lets everyone in when the list is empty', () => {
    expect(emailSyncAllowed([], 'anyone@school.edu')).toBe(true)
  })

  it('only lets listed emails in when a list is set', () => {
    const list = parseEmailList('tin@example.com')
    expect(emailSyncAllowed(list, 'TIN@example.com ')).toBe(true)
    expect(emailSyncAllowed(list, 'student@school.edu')).toBe(false)
    expect(emailSyncAllowed(list, undefined)).toBe(false)
  })
})
