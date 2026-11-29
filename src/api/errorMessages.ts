import { ERROR_CODE_MESSAGES } from './errorCodes'
import { isApiError } from './errors'

// For errors without a known code: a Danish text per HTTP status.
const STATUS_MESSAGES: Readonly<Record<number, string>> = {
  400: 'Nogle af oplysningerne er ugyldige.',
  401: 'Du er ikke logget ind. Log ind igen.',
  403: 'Du har ikke adgang til det.',
  404: 'Det findes ikke længere. Genindlæs siden.',
  409: 'Det kan ikke lade sig gøre lige nu.',
  429: 'For mange forsøg. Vent et øjeblik, og prøv igen.',
}

const FALLBACK = 'Noget gik galt. Prøv igen.'

/**
 * The Danish text to show the user for an error. The backend's own message is English and meant for
 * logs, so it is never shown: the text comes from the backend's `code`, else from the HTTP status.
 */
export function describeError(error: unknown): string {
  if (isApiError(error)) {
    const code = error.problem?.code
    if (typeof code === 'string' && ERROR_CODE_MESSAGES[code]) return ERROR_CODE_MESSAGES[code]
    if (error.status >= 500) return 'Serveren fejlede. Prøv igen om lidt.'
    return STATUS_MESSAGES[error.status] ?? FALLBACK
  }
  // fetch throws a TypeError when the server cannot be reached.
  if (error instanceof TypeError)
    return 'Kunne ikke få forbindelse til serveren. Prøv igen om lidt.'
  // Errors made in the frontend itself (e.g. the attack timeout) are written in Danish already.
  if (error instanceof Error && error.message) return error.message
  return FALLBACK
}
