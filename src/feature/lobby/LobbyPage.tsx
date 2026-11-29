import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { queryKeys } from '../../api/query/queryKeys'
import { describeAuthError } from '../auth/authErrors'
import { useAuth, useForgotPassword, useLogout } from '../auth/useAuth'
import { startGame } from '../game/api'
import { territoriesQuery } from '../game/queries'
import { createGame, joinGame, leaveGame } from './api'
import { gamesQuery } from './queries'
import CreateGamePanel from './CreateGamePanel'
import MapBackdrop from '../map/MapBackdrop'
import MyGamesPanel from './MyGamesPanel'
import OpenGamesPanel from './OpenGamesPanel'
import { useLobbyHub } from './useLobbyHub'

const LOBBY_POLL_INTERVAL_MS = 5000

/** The lobby: the board blurred in the background, with panels to create, join and start games. */
function LobbyPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const logoutMutation = useLogout()
  // The password is changed through the same mail link as "Glemt password", so the mail proves it is them.
  const changePasswordMutation = useForgotPassword()
  // Games others create, join or start are pushed by the lobby hub. Without a live connection
  // we poll instead. TanStack Query pauses the polling while the tab is in the background.
  const lobbyStatus = useLobbyHub()
  const refetchInterval = lobbyStatus === 'connected' ? false : LOBBY_POLL_INTERVAL_MS
  const games = useQuery({ ...gamesQuery(), refetchInterval })

  const openGames = games.data?.filter((game) => game.state === 'Lobby') ?? []
  // Only started games the user plays in, so "Fortsæt" always leads somewhere they belong. A won
  // game stays here until every player has seen the result.
  const myInProgressGames =
    games.data?.filter(
      (game) =>
        (game.state === 'InProgress' || game.state === 'Concluding') &&
        game.players.some((player) => player.userId === user?.id),
    ) ?? []

  const joinMutation = useMutation({
    mutationFn: ({ gameId, color }: { gameId: string; color: string }) =>
      joinGame(gameId, { color }),
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.games.all() })
      void navigate({ to: '/games/$gameId', params: { gameId: variables.gameId } })
    },
  })

  // One request: the backend creates the game and joins the host with their color together.
  const createMutation = useMutation({
    mutationFn: createGame,
    onSuccess: async (game) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.games.all() })
      void navigate({ to: '/games/$gameId', params: { gameId: game.id } })
    },
  })

  const leaveMutation = useMutation({
    mutationFn: ({ gameId, playerId }: { gameId: string; playerId: string }) =>
      leaveGame(gameId, playerId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.games.all() }),
  })

  const startMutation = useMutation({
    mutationFn: startGame,
    onSuccess: async (game) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.games.all() })
      await queryClient.invalidateQueries({ queryKey: queryKeys.games.detail(game.id) })
      await queryClient.fetchQuery(territoriesQuery(game.id))
      void navigate({ to: '/games/$gameId', params: { gameId: game.id } })
    },
  })

  return (
    <div className="relative min-h-screen text-stone-100">
      <MapBackdrop />

      <main className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:py-16">
        <header className="text-center">
          <p className="text-xs font-semibold tracking-[0.35em] text-amber-300/80 uppercase">
            Verdensherredømme venter
          </p>
          <h1 className="mt-2 font-serif text-6xl font-bold tracking-[0.15em] text-amber-50 drop-shadow-[0_4px_24px_rgb(0_0_0/0.8)] sm:text-7xl">
            RISK
          </h1>
          {user && (
            <>
              <p className="mt-3 text-stone-300">
                Velkommen, <span className="font-medium text-amber-100">{user.userName}</span>
                <button
                  type="button"
                  onClick={() => changePasswordMutation.mutate({ email: user.email })}
                  disabled={changePasswordMutation.isPending || changePasswordMutation.isSuccess}
                  className="ml-3 text-sm text-stone-400 underline hover:text-white disabled:opacity-50"
                >
                  Skift password
                </button>
                <button
                  type="button"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  className="ml-3 text-sm text-stone-400 underline hover:text-white disabled:opacity-50"
                >
                  Log ud
                </button>
              </p>
              {changePasswordMutation.isSuccess && (
                <p role="status" className="mt-2 text-sm text-emerald-200">
                  Vi har sendt et link til {user.email}, hvor du kan vælge et nyt password.
                </p>
              )}
              {changePasswordMutation.error && (
                <p role="alert" className="mt-2 text-sm text-red-200">
                  {describeAuthError(changePasswordMutation.error).message}
                </p>
              )}
            </>
          )}
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <CreateGamePanel
            onCreate={(request) => createMutation.mutate(request)}
            isPending={createMutation.isPending}
            error={createMutation.error}
          />
          <div className="flex flex-col gap-6">
            <OpenGamesPanel
              games={openGames}
              isLoading={games.isLoading}
              loadError={games.error}
              actionError={joinMutation.error ?? leaveMutation.error ?? startMutation.error}
              currentUserId={user?.id}
              onJoin={(game, color) => joinMutation.mutate({ gameId: game.id, color })}
              onLeave={(game, playerId) => leaveMutation.mutate({ gameId: game.id, playerId })}
              onStart={(game) => startMutation.mutate(game.id)}
              isJoining={joinMutation.isPending}
              isLeaving={leaveMutation.isPending}
              isStarting={startMutation.isPending}
            />
            {!games.isLoading && !games.error && (
              <MyGamesPanel inProgressGames={myInProgressGames} currentUserId={user?.id} />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default LobbyPage
