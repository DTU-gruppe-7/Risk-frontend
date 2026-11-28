import { COMMON_PASSWORDS } from './commonPasswords'

/** Same as the backend's Identity options (RequiredLength). NIST SP 800-63B: length, no composition rules. */
export const MIN_PASSWORD_LENGTH = 15

/** Same as the backend's CommonPasswordValidator: the part before "@" is only checked from 4 characters. */
const MIN_EMAIL_NAME_LENGTH = 4

/**
 * - `idle`: nothing to judge yet (no password, or a rule that can only be checked once the password is long enough)
 * - `met`: the rule is satisfied
 * - `unmet`: the backend will reject the password because of this rule
 */
export type RequirementStatus = 'idle' | 'met' | 'unmet'

export interface PasswordRequirement {
  id: 'length' | 'email' | 'common'
  label: string
  status: RequirementStatus
  /** Extra detail, e.g. "9/15". */
  detail?: string
}

/**
 * The backend's password rules, checked live while the user types, so the page can show which
 * rule a password breaks before it is submitted. The backend still checks everything itself.
 * Pass `email: null` when the page does not know the email (a reset link opened while logged out):
 * the email rule is then left out, and the backend's answer shows it if it is broken.
 */
export function passwordRequirements(
  password: string,
  email: string | null,
): PasswordRequirement[] {
  const empty = password.length === 0
  const longEnough = password.length >= MIN_PASSWORD_LENGTH

  const requirements: PasswordRequirement[] = [
    {
      id: 'length',
      label: `Mindst ${MIN_PASSWORD_LENGTH} tegn`,
      status: longEnough ? 'met' : empty ? 'idle' : 'unmet',
      detail: `${password.length}/${MIN_PASSWORD_LENGTH}`,
    },
  ]

  if (email !== null) {
    const emailName = email.trim().split('@')[0].toLowerCase()
    const containsEmail =
      emailName.length >= MIN_EMAIL_NAME_LENGTH && password.toLowerCase().includes(emailName)
    requirements.push({
      id: 'email',
      label: 'Indeholder ikke din email',
      status: empty ? 'idle' : containsEmail ? 'unmet' : 'met',
    })
  }

  requirements.push({
    id: 'common',
    label: 'Er ikke et af de mest brugte passwords',
    // The list only holds passwords of 15+ characters, so a shorter one cannot be judged yet.
    status: !longEnough ? 'idle' : COMMON_PASSWORDS.has(password.toLowerCase()) ? 'unmet' : 'met',
  })
  return requirements
}

export function isPasswordAcceptable(password: string, email: string | null): boolean {
  return passwordRequirements(password, email).every((r) => r.status === 'met')
}
