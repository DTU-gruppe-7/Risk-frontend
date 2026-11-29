// The auth contract comes from the backend's openapi.json (src/types/backend.d.ts, `npm run gen:api`).
// The names here are the frontend's own, so the rest of the code need not know the backend's class names,
// and so a change in the backend shows up as a type error in `npm run build`.
import type { Schemas } from './schema'

/** The domain's user id (not ApplicationUser), so it matches the players' `userId`. */
export type AuthUser = Schemas['AuthUserResponse']

export type LoginRequest = Schemas['LoginRequest']

export type RegisterRequest = Schemas['RegisterRequest']

/** Registering does not log in. The user must first confirm their email via the link in the mail. */
export type RegisterResponse = Schemas['RegisterResponse']

export type EmailRequest = Schemas['EmailRequest']

/** userId and token from the link in the confirmation mail. */
export type ConfirmEmailRequest = Schemas['ConfirmEmailRequest']

/** userId and token from the link in the reset mail, plus the new password. */
export type ResetPasswordRequest = Schemas['ResetPasswordRequest']

/**
 * Login, registration and refresh return this. The refresh token is not included: the backend sets
 * it as an HttpOnly cookie, so JavaScript (and therefore XSS) can never read it.
 */
export type AuthResponse = Schemas['AuthResponse']
