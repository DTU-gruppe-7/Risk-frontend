import { describe, expect, it } from 'vitest'
import { ApiError, type ProblemDetails } from './errors'
import { describeError } from './errorMessages'

const apiError = (status: number, problem: ProblemDetails | null) =>
  new ApiError(status, problem, 'Request failed')

describe('describeError', () => {
  it('shows the Danish text for a known code, never the English detail', () => {
    const error = apiError(409, { code: 'NotYourTurn', detail: "It is not this player's turn." })
    expect(describeError(error)).toBe('Det er ikke din tur.')
  })

  it('falls back to a Danish text for the status when the code is unknown', () => {
    expect(describeError(apiError(409, { code: 'SomethingNew', detail: 'Nope.' }))).toBe(
      'Det kan ikke lade sig gøre lige nu.',
    )
    expect(describeError(apiError(503, null))).toMatch(/Serveren fejlede/)
  })

  it('tells the user when the server cannot be reached', () => {
    expect(describeError(new TypeError('Failed to fetch'))).toMatch(/forbindelse/)
  })

  it("shows the frontend's own Danish messages as they are", () => {
    expect(describeError(new Error('Serveren svarede ikke på angrebet. Prøv igen.'))).toBe(
      'Serveren svarede ikke på angrebet. Prøv igen.',
    )
  })
})
