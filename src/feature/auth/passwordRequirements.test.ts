import { describe, expect, it } from 'vitest'
import { isPasswordAcceptable, passwordRequirements } from './passwordRequirements'

function statuses(password: string, email = 'alice@example.com') {
  return Object.fromEntries(passwordRequirements(password, email).map((r) => [r.id, r.status]))
}

describe('passwordRequirements', () => {
  it('judges nothing before the user types', () => {
    expect(statuses('')).toEqual({ length: 'idle', email: 'idle', common: 'idle' })
  })

  it('counts the characters towards 15', () => {
    const [length] = passwordRequirements('short one', 'alice@example.com')
    expect(length).toMatchObject({ status: 'unmet', detail: '9/15' })
    expect(statuses('exactly fifteen').length).toBe('met')
  })

  it('accepts a long passphrase without digits, capitals or symbols', () => {
    expect(statuses('violet mountain river lamp')).toEqual({
      length: 'met',
      email: 'met',
      common: 'met',
    })
    expect(isPasswordAcceptable('violet mountain river lamp', 'alice@example.com')).toBe(true)
  })

  it('rejects a password containing the part of the email before @, ignoring case', () => {
    expect(statuses('ALICE-is-my-password').email).toBe('unmet')
    expect(isPasswordAcceptable('ALICE-is-my-password', 'Alice@example.com')).toBe(false)
  })

  it('ignores an email name shorter than 4 characters, like the backend', () => {
    expect(statuses('bob-is-my-long-password', 'bob@example.com').email).toBe('met')
  })

  it('leaves out the email rule when the email is unknown', () => {
    expect(passwordRequirements('alice-is-my-password', null).map((r) => r.id)).toEqual([
      'length',
      'common',
    ])
    expect(isPasswordAcceptable('alice-is-my-password', null)).toBe(true)
  })

  it('only judges common passwords once the password is long enough', () => {
    expect(statuses('password').common).toBe('idle')
    expect(statuses('123456789012345').common).toBe('unmet')
    expect(statuses('PASSWORDPASSWORD').common).toBe('unmet')
  })
})
