import { isApiError } from '../../api/errors'

export type AuthField = 'userName' | 'email' | 'password'

export interface AuthErrorView {
  /** A message for the whole form, or null if every problem belongs to a field. */
  message: string | null
  /** A message under each field that caused a problem. */
  fields: Partial<Record<AuthField, string>>
  /** The backend's `code`, e.g. "EmailNotConfirmed", so the page can show a special view. */
  code: string | null
}

// The backend's error codes (Identity's and its own) in Danish, and which field they belong to.
const FIELD_ERRORS: Record<string, { field: AuthField; message: string }> = {
  PasswordTooShort: { field: 'password', message: 'Passwordet skal være mindst 15 tegn.' },
  PasswordTooCommon: {
    field: 'password',
    message: 'Passwordet er et af de mest brugte. Vælg et andet.',
  },
  PasswordContainsEmail: { field: 'password', message: 'Passwordet må ikke indeholde din email.' },
  DuplicateEmail: { field: 'email', message: 'Der findes allerede en bruger med den email.' },
  DuplicateUserName: { field: 'email', message: 'Der findes allerede en bruger med den email.' },
  InvalidEmail: { field: 'email', message: 'Emailen er ikke gyldig.' },
  InvalidUserName: { field: 'email', message: 'Emailen indeholder tegn, der ikke er tilladt.' },
}

const CODE_MESSAGES: Record<string, string> = {
  EmailNotConfirmed: 'Du skal bekræfte din email, før du kan logge ind.',
  InvalidToken: 'Linket er ugyldigt, udløbet eller allerede brugt.',
}

/** Turns an error from the auth endpoints into Danish text placed where it belongs in the form. */
export function describeAuthError(error: unknown): AuthErrorView {
  if (!isApiError(error)) {
    // fetch throws a TypeError when the server cannot be reached.
    return {
      message:
        error instanceof TypeError
          ? 'Kunne ikke få forbindelse til serveren. Prøv igen om lidt.'
          : 'Noget gik galt. Prøv igen.',
      fields: {},
      code: null,
    }
  }

  const code = typeof error.problem?.code === 'string' ? error.problem.code : null
  if (code && CODE_MESSAGES[code]) return { message: CODE_MESSAGES[code], fields: {}, code }

  if (error.status === 401)
    return { message: 'Forkert email eller password.', fields: {}, code: null }
  if (error.status === 429)
    return { message: 'For mange forsøg. Vent et minut, og prøv igen.', fields: {}, code: null }

  const errors = error.problem?.errors
  if (errors) {
    const fields: AuthErrorView['fields'] = {}
    const unknown: string[] = []
    for (const [key, messages] of Object.entries(errors)) {
      const known = FIELD_ERRORS[key]
      if (known) fields[known.field] ??= known.message
      else unknown.push(...messages)
    }
    return { message: unknown.length ? unknown.join(' ') : null, fields, code: null }
  }

  return { message: error.message || 'Noget gik galt. Prøv igen.', fields: {}, code }
}
