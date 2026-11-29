import { API_BASE_URL, HUB_URLS } from '../api/config'
import { getValidAccessToken } from '../api/auth/session'
import type { GameSummaryDto } from '../feature/lobby/types'
import { createSignalRHub } from './signalrHub'

// Events the server pushes to everyone in the lobby. Names must match the backend's ILobbyClient.
export type LobbyHubEvents = {
  /** A game was created, or its players, settings or state changed. Moves in a running game are not sent. */
  GameChanged: (game: GameSummaryDto) => void
  /** A game no longer exists. */
  GameRemoved: (gameId: string) => void
}

// Methods the client calls on the server.
export type LobbyHubMethods = {
  JoinLobby: () => Promise<void>
  LeaveLobby: () => Promise<void>
}

export const lobbyHub = createSignalRHub<LobbyHubEvents, LobbyHubMethods>(
  API_BASE_URL + HUB_URLS.lobby,
  { getAccessToken: getValidAccessToken },
)
