import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/useAuth'
import { lobbyHub } from '../../realtime/lobbyHub'
import { useHubGroup } from '../../realtime/useHubGroup'
import { gamesQuery, myFinishedGamesQuery } from '../game/queries'
import { removeGame, upsertGame } from './lobbyCache'

/**
 * Connects to the lobby hub and writes pushed changes into the game list in the TanStack cache.
 * Returns the connection status.
 *
 * The server only sends changes, not the list, so the list is fetched again on every join
 * (also after a reconnect): anything that changed while we were not in the group is not sent again.
 */
export function useLobbyHub() {
  const queryClient = useQueryClient()
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const { queryKey } = gamesQuery()
    // Before the first fetch there is no list to change. That fetch will contain the game.
    const offChanged = lobbyHub.on('GameChanged', (game) => {
      if (game.state !== 'Finished') {
        queryClient.setQueryData(queryKey, (games) => games && upsertGame(games, game))
        return
      }
      // A finished game leaves the lobby's list. The finished list is only fetched again if it is
      // open; otherwise it is fetched the next time it is opened anyway.
      queryClient.setQueryData(queryKey, (games) => games && removeGame(games, game.id))
      void queryClient.invalidateQueries({ queryKey: myFinishedGamesQuery().queryKey })
    })
    const offRemoved = lobbyHub.on('GameRemoved', (gameId) =>
      queryClient.setQueryData(queryKey, (games) => games && removeGame(games, gameId)),
    )
    return () => {
      offChanged()
      offRemoved()
    }
  }, [queryClient])

  return useHubGroup(lobbyHub, {
    key: 'lobby',
    enabled: isAuthenticated,
    join: async () => {
      await lobbyHub.invoke('JoinLobby')
      void queryClient.invalidateQueries({ queryKey: gamesQuery().queryKey })
    },
    leave: () => lobbyHub.invoke('LeaveLobby'),
  })
}
