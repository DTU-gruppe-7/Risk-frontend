import type { GameSummaryDto } from '../game/types'

/**
 * The game list with a pushed game put in, newest first like GET /api/games.
 * A game we already have in the same or a newer version is left as it is, since pushes and
 * fetches can arrive out of order.
 */
export function upsertGame(games: GameSummaryDto[], game: GameSummaryDto): GameSummaryDto[] {
  const current = games.find((g) => g.id === game.id)
  if (current && current.version >= game.version) return games

  return [...games.filter((g) => g.id !== game.id), game].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}

/** The game list without the given game. */
export function removeGame(games: GameSummaryDto[], gameId: string): GameSummaryDto[] {
  return games.some((g) => g.id === gameId) ? games.filter((g) => g.id !== gameId) : games
}
