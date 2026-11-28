import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  confirmEmail,
  forgotPassword,
  login,
  logout,
  register,
  resendConfirmation,
  resetPassword,
  restoreSession,
} from './auth'
import { getSession, setSession } from './session'

const USER = { id: 'u1', userName: 'alice', email: 'alice@example.com' }

/** An unsigned JWT that expires in 15 minutes. The session only reads "exp". */
function token() {
  const exp = Math.floor(Date.now() / 1000) + 15 * 60
  const payload = btoa(JSON.stringify({ exp }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  return `header.${payload}.signature`
}

function authResponse() {
  return new Response(JSON.stringify({ accessToken: token(), user: USER }), { status: 200 })
}

beforeEach(() => setSession(null))
afterEach(() => vi.unstubAllGlobals())

describe('login', () => {
  it('stores the session and sends the refresh cookie, but no access token', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(authResponse())
    vi.stubGlobal('fetch', fetchMock)

    const user = await login({ email: USER.email, password: 'correct horse battery staple' })

    const [url, init] = fetchMock.mock.calls[0]
    expect(user).toEqual(USER)
    expect(getSession()?.user).toEqual(USER)
    expect(url).toBe('/api/auth/login')
    expect(init?.credentials).toBe('include')
    expect(new Headers(init?.headers).has('Authorization')).toBe(false)
  })

  it('stores no session when the login is rejected', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(null, { status: 401 })),
    )

    await expect(login({ email: USER.email, password: 'wrong' })).rejects.toMatchObject({
      status: 401,
    })
    expect(getSession()).toBeNull()
  })
})

describe('logout', () => {
  it('ends the session locally, even when the request to the backend fails', async () => {
    setSession({ accessToken: token(), user: USER })
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValueOnce(new TypeError('offline')))

    await expect(logout()).rejects.toThrow('offline')
    expect(getSession()).toBeNull()
  })
})

describe('restoreSession', () => {
  it('returns the user when the refresh cookie is still valid', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValueOnce(authResponse()))

    expect(await restoreSession()).toEqual(USER)
  })

  it('returns null when there is no valid refresh cookie', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(null, { status: 401 })),
    )

    expect(await restoreSession()).toBeNull()
  })
})

describe('register', () => {
  it('does not log in: the email must be confirmed first', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ email: USER.email }), { status: 202 }),
        ),
    )

    const response = await register({
      userName: 'alice',
      email: USER.email,
      password: 'x'.repeat(15),
    })

    expect(response).toEqual({ email: USER.email })
    expect(getSession()).toBeNull()
  })
})

describe('confirmEmail', () => {
  it('logs in with the values from the link', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(authResponse())
    vi.stubGlobal('fetch', fetchMock)

    const user = await confirmEmail({ userId: 'id-1', token: 'tok' })

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/auth/confirm-email')
    expect(JSON.parse(String(init?.body))).toEqual({ userId: 'id-1', token: 'tok' })
    expect(init?.credentials).toBe('include')
    expect(user).toEqual(USER)
    expect(getSession()?.user).toEqual(USER)
  })

  it('keeps the session empty and passes on the code when the link is invalid', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ status: 400, code: 'InvalidToken' }), { status: 400 }),
        ),
    )

    await expect(confirmEmail({ userId: 'id-1', token: 'old' })).rejects.toMatchObject({
      status: 400,
      problem: { code: 'InvalidToken' },
    })
    expect(getSession()).toBeNull()
  })
})

describe('resetPassword', () => {
  it('ends the local session, because the backend ends every login', async () => {
    setSession({ accessToken: token(), user: USER })
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    await resetPassword({ userId: 'id-1', token: 'tok', newPassword: 'a new long password' })

    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/reset-password')
    expect(getSession()).toBeNull()
  })
})

describe('forgotPassword and resendConfirmation', () => {
  it('post the email and accept an empty 202', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 202 }))
      .mockResolvedValueOnce(new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', fetchMock)

    await forgotPassword({ email: USER.email })
    await resendConfirmation({ email: USER.email })

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/api/auth/forgot-password',
      '/api/auth/resend-confirmation',
    ])
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({ email: USER.email })
  })
})
