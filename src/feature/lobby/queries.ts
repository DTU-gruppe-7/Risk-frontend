import { apiQuery } from '../../api/query/apiQuery'
import { queryKeys } from '../../api/query/queryKeys'
import type { GameSummaryDto } from './types'

/** Open and running games, newest first. Finished games are left out, see myFinishedGamesQuery. */
export const gamesQuery = () =>
  apiQuery<GameSummaryDto[]>(queryKeys.games.list(), '/api/games', {
    query: { state: ['Lobby', 'InProgress'] },
  })

/**
 * The finished games the current user played in or hosted, the most recently ended first.
 * Always stale, so it is fetched again every time the list is shown, and never polled.
 */
export const myFinishedGamesQuery = () => ({
  ...apiQuery<GameSummaryDto[]>(queryKeys.games.finished(), '/api/users/me/games', {
    query: { state: 'Finished' },
  }),
  staleTime: 0,
})
