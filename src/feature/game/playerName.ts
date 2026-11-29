import type { LobbyPlayerDto, PlayerDto } from './types'

/** What a player is called in the UI. Falls back to the turn order if the user name is missing. */
export function playerName(player: PlayerDto) {
  return player.userName || `Spiller ${player.turnOrder}`
}

/** What a player in a game list is called. Lists have no turn order to fall back on. */
export function lobbyPlayerName(player: LobbyPlayerDto) {
  return player.userName || 'Ukendt spiller'
}
