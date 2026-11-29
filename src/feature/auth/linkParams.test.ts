import { describe, expect, it } from 'vitest'
import { readLinkParams } from './linkParams'

describe('readLinkParams', () => {
  it('reads userId and token from the fragment', () => {
    expect(readLinkParams('#userId=abc-123&token=Q2ZE_-x', {})).toEqual({
      userId: 'abc-123',
      token: 'Q2ZE_-x',
    })
  })

  it('decodes escaped values', () => {
    expect(readLinkParams('#userId=a%2Fb&token=t%3D', {})).toEqual({ userId: 'a/b', token: 't=' })
  })

  it('falls back to the query string for links mailed before the change', () => {
    expect(readLinkParams('', { userId: 'old-id', token: 'old-token' })).toEqual({
      userId: 'old-id',
      token: 'old-token',
    })
  })

  it('prefers the fragment over the query string', () => {
    expect(readLinkParams('#userId=new&token=t', { userId: 'old', token: 'o' })).toEqual({
      userId: 'new',
      token: 't',
    })
  })

  it('returns nothing usable for an incomplete fragment', () => {
    expect(readLinkParams('#userId=only-id', {})).toEqual({ userId: undefined, token: undefined })
  })
})
