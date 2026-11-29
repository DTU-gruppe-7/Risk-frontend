// The lobby's types. As in feature/game/types.ts they come from the backend's openapi.json
// (src/types/backend.d.ts, `npm run gen:api`).
import type { Schemas } from '../../api/schema'

/** A player as the game list sends it: `id` is the player's id (not the user's) and is used to leave the game. */
export type LobbyPlayerDto = Schemas['LobbyPlayerResponse']
/** `turnTimeLimit` is seconds per turn, 0 = no limit. `players` is sorted by turn order. */
export type GameSummaryDto = Schemas['GameSummaryResponse']
/** With `color` the host joins in the same request. */
export type CreateGameRequest = Schemas['CreateGameRequest']
export type JoinGameRequest = Schemas['JoinGameRequest']
