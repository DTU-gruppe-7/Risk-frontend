import { api } from '../client'
import { AUTH_ENDPOINTS } from '../config'
import { refreshSession, setSession } from './session'
import type {
  AuthResponse,
  AuthUser,
  ConfirmEmailRequest,
  EmailRequest,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest,
} from '../types'

//No access token is needed for these, but the refresh cookie must be sent and received.
const authOptions = { auth: false, credentials: 'include' } as const

export async function login(body: LoginRequest): Promise<AuthUser> {
  const response = await api.post<AuthResponse, LoginRequest>(
    AUTH_ENDPOINTS.login,
    body,
    authOptions,
  )
  setSession(response)
  return response.user
}

/** Creates the account. Does not log in: the backend emails a link the user must open first. */
export function register(body: RegisterRequest): Promise<RegisterResponse> {
  return api.post<RegisterResponse, RegisterRequest>(AUTH_ENDPOINTS.register, body, authOptions)
}

/** Confirms the email with the values from the link and logs the user in. */
export async function confirmEmail(body: ConfirmEmailRequest): Promise<AuthUser> {
  const response = await api.post<AuthResponse, ConfirmEmailRequest>(
    AUTH_ENDPOINTS.confirmEmail,
    body,
    authOptions,
  )
  setSession(response)
  return response.user
}

/** Asks for a new confirmation link. The backend answers the same whether or not the address exists. */
export function resendConfirmation(body: EmailRequest): Promise<void> {
  return api.post<void, EmailRequest>(AUTH_ENDPOINTS.resendConfirmation, body, authOptions)
}

/** Asks for a password reset link. The backend answers the same whether or not the address exists. */
export function forgotPassword(body: EmailRequest): Promise<void> {
  return api.post<void, EmailRequest>(AUTH_ENDPOINTS.forgotPassword, body, authOptions)
}

/**
 * Sets a new password with the values from the reset link. The backend ends every login,
 * including this one, so the local session is cleared too and the user logs in again.
 */
export async function resetPassword(body: ResetPasswordRequest): Promise<void> {
  await api.post<void, ResetPasswordRequest>(AUTH_ENDPOINTS.resetPassword, body, authOptions)
  setSession(null)
}

export async function logout(): Promise<void> {
  try {
    // The backend revokes the refresh token and deletes the cookie.
    await api.post(AUTH_ENDPOINTS.logout, undefined, authOptions)
  } finally {
    // Log out locally even if the request fails.
    setSession(null)
  }
}

/** Restores the session from the refresh cookie, e.g. after a page reload */
export async function restoreSession(): Promise<AuthUser | null> {
  const session = await refreshSession()
  return session?.user ?? null
}
