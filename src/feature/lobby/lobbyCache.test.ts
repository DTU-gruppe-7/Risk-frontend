import { describe, expect, it } from 'vitest'
import type { GameSummaryDto } from '../game/types'
import { removeGame, upsertGame } from './lobbyCache'

const game = (id: string, version: number, createdAt: string, playerCount = 1) =>
  ({ id, version, createdAt, playerCount }) as GameSummaryDto

describe('upsertGame', () => {
  it('adds a new game, newest first', () => {
    const games = [game('a', 1, '2026-11-29T10:00:00Z')]
    const result = upsertGame(games, game('b', 1, '2026-11-29T11:00:00Z'))
    expect(result.map((g) => g.id)).toEqual(['b', 'a'])
  })

  it('replaces a game with a newer version in place', () => {
    const games = [game('b', 1, '2026-11-29T11:00:00Z'), game('a', 1, '2026-11-29T10:00:00Z')]
    const result = upsertGame(games, game('a', 2, '2026-11-29T10:00:00Z', 2))
    expect(result.map((g) => g.id)).toEqual(['b', 'a'])
    expect(result[1].playerCount).toBe(2)
  })

  it('ignores a push older than or equal to what we have', () => {
    const games = [game('a', 3, '2026-11-29T10:00:00Z', 3)]
    expect(upsertGame(games, game('a', 2, '2026-11-29T10:00:00Z', 2))).toBe(games)
    expect(upsertGame(games, game('a', 3, '2026-11-29T10:00:00Z', 2))).toBe(games)
  })
})

describe('removeGame', () => {
  it('removes the game', () => {
    const games = [game('a', 1, '2026-11-29T10:00:00Z'), game('b', 1, '2026-11-29T11:00:00Z')]
    expect(removeGame(games, 'a').map((g) => g.id)).toEqual(['b'])
  })

  it('returns the same list when the game is not there', () => {
    const games = [game('a', 1, '2026-11-29T10:00:00Z')]
    expect(removeGame(games, 'x')).toBe(games)
  })
})
