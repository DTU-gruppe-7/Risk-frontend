// Auth-kontrakten kommer fra backendens openapi.json (src/types/backend.d.ts, `npm run gen:api`).
// Navnene her er frontendens egne, så resten af koden ikke skal kende backendens klassenavne,
// og så en ændring i backenden viser sig som en typefejl ved `npm run build`.
import type { Schemas } from './schema'

/** Domænets bruger-id (ikke ApplicationUser), så det passer med spillernes `userId`. */
export type AuthUser = Schemas['AuthUserResponse']

export type LoginRequest = Schemas['LoginRequest']

export type RegisterRequest = Schemas['RegisterRequest']

/** Registrering logger ikke ind. Brugeren skal først bekræfte sin email via linket i mailen. */
export type RegisterResponse = Schemas['RegisterResponse']

export type EmailRequest = Schemas['EmailRequest']

/** userId og token fra linket i bekræftelsesmailen. */
export type ConfirmEmailRequest = Schemas['ConfirmEmailRequest']

/** userId og token fra linket i nulstillingsmailen plus det nye password. */
export type ResetPasswordRequest = Schemas['ResetPasswordRequest']

/**
 * Login, registrering og refresh returnerer dette. Refresh-tokenet er ikke med: backenden sætter
 * det som en HttpOnly-cookie, så JavaScript (og dermed XSS) aldrig kan læse det.
 */
export type AuthResponse = Schemas['AuthResponse']
