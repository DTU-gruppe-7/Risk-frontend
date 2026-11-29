// Lobbyens typer. Som i feature/game/types.ts kommer de fra backendens openapi.json
// (src/types/backend.d.ts, `npm run gen:api`).
import type { Schemas } from '../../api/schema'

/** En spiller, som spillisten sender den: `id` er spillerens id (ikke brugerens) og bruges til at forlade spillet. */
export type LobbyPlayerDto = Schemas['LobbyPlayerResponse']
/** `turnTimeLimit` er sekunder pr. tur, 0 = ingen grænse. `players` er sorteret efter turrækkefølge. */
export type GameSummaryDto = Schemas['GameSummaryResponse']
/** Med `color` joiner værten i samme request. */
export type CreateGameRequest = Schemas['CreateGameRequest']
export type JoinGameRequest = Schemas['JoinGameRequest']
