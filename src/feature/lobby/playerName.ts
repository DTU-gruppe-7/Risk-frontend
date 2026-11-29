import type { LobbyPlayerDto } from './types'

/** What a player in a game list is called. Lists have no turn order to fall back on. */
export function lobbyPlayerName(player: LobbyPlayerDto) {
  return player.userName || 'Ukendt spiller'
}
