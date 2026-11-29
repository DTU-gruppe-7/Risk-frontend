import { describe, expect, it } from 'vitest'
import { ApiError, type ProblemDetails } from '../../api/errors'
import { describeAuthError } from './authErrors'

const apiError = (status: number, problem: ProblemDetails | null) =>
  new ApiError(status, problem, 'Bad Request')

describe('describeAuthError', () => {
  it('puts password and email errors under their fields in Danish', () => {
    const view = describeAuthError(
      apiError(400, {
        status: 400,
        errors: {
          PasswordTooShort: ['Passwords must be at least 15 characters.'],
          PasswordTooCommon: ['This password is too common. Choose another one.'],
          DuplicateEmail: ["Email 'a@b.dk' is already taken."],
        },
      }),
    )

    expect(view.message).toBeNull()
    expect(view.fields).toEqual({
      password: 'Passwordet skal være mindst 15 tegn.',
      email: 'Der findes allerede en bruger med den email.',
    })
  })

  it('shows unknown validation errors with a Danish text, never the English one', () => {
    const view = describeAuthError(apiError(400, { errors: { Something: ['Went wrong.'] } }))
    expect(view).toMatchObject({ message: 'Nogle af oplysningerne er ugyldige.', fields: {} })
  })

  it('recognises an unconfirmed email by its code', () => {
    const view = describeAuthError(apiError(403, { code: 'EmailNotConfirmed', detail: 'Confirm…' }))
    expect(view).toMatchObject({
      code: 'EmailNotConfirmed',
      message: 'Du skal bekræfte din email, før du kan logge ind.',
    })
  })

  it('explains an invalid or used link', () => {
    expect(describeAuthError(apiError(400, { code: 'InvalidToken' })).message).toBe(
      'Linket er ugyldigt, udløbet eller allerede brugt.',
    )
  })

  it('translates wrong credentials and rate limiting', () => {
    expect(
      describeAuthError(apiError(401, { detail: 'Email or password is incorrect.' })).message,
    ).toBe('Forkert email eller password.')
    expect(describeAuthError(apiError(429, null)).message).toBe(
      'For mange forsøg. Vent et minut, og prøv igen.',
    )
  })

  it('explains a network failure', () => {
    expect(describeAuthError(new TypeError('Failed to fetch')).message).toMatch(/forbindelse/)
  })
})
