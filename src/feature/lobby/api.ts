import { api } from '../../api/client'
import type { GameDto, PlayerDto } from '../game/types'
import type { CreateGameRequest, JoinGameRequest } from './types'

export function createGame(request: CreateGameRequest) {
  return api.post<GameDto, CreateGameRequest>('/api/games', request)
}

export function joinGame(gameId: string, request: JoinGameRequest) {
  return api.post<PlayerDto, JoinGameRequest>(`/api/games/${gameId}/players`, request)
}

/** Leaves a game that has not started yet. Takes the player id, not the user id. */
export function leaveGame(gameId: string, playerId: string) {
  return api.delete(`/api/games/${gameId}/players/${playerId}`)
}
