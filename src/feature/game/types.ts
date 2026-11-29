// The game's types. The REST DTOs come from the backend's openapi.json (src/types/backend.d.ts,
// `npm run gen:api`), so a change in the backend shows up as a type error in `npm run build`.
// The names are the frontend's own, so the components need not know the backend's class names.
//
// The types for the SignalR messages at the bottom are hand-written, because the hub is not part of OpenAPI.
// They must match the backend's GameHub/IGameClient, but build on the generated types where possible.
import type { Schemas } from '../../api/schema'

// --- Enums (strings with the C# names, because the backend uses JsonStringEnumConverter) ---

export type GamePhase = Schemas['GamePhase']
/** 'Fixed': a set's value depends on the cards. 'Progressive': every set traded gives more than the one before. */
export type CardTradeMode = Schemas['CardTradeMode']
export type GameVictoryMode = Schemas['GameVictoryMode']
export type BattleSide = Schemas['BattleSide']
export type BonusCardType = Schemas['BonusCardType']

// --- Spillet ---

/** `mustTradeCards` is only true for the current player, when the backend will not let them go on without trading. */
export type PlayerDto = Schemas['PlayerSummaryResponse']
export type TerritoryDto = Schemas['TerritoryResponse']
/** `round` counts from 1. `upcomingTradeValues` is empty with fixed values. */
export type GameDto = Schemas['GameDetailResponse']
/** A conquest waiting for the attacker to move troops in. Territory ids are state ids (TerritoryDto.id). */
export type PendingConquestDto = Schemas['PendingConquestResponse']

// --- Actions (territory ids are state ids, TerritoryDto.id, not the map's slugs) ---

export type DeployTroopsRequest = Schemas['DeployTroopsRequest']
/** Ends the current phase. Must name the next phase, so a repeated request cannot skip one. */
export type SetPhaseRequest = Schemas['SetPhaseRequest']
/**
 * `attackingTroopsCount` is the attacker's dice: 1-3 and fewer than the troops in the territory.
 * The backend decides the defender's dice itself.
 */
export type AttackRequest = Schemas['AttackRequest']
export type BlitzRequest = Schemas['BlitzRequest']
/** Moves troops into a territory just conquered, which completes the conquest. */
export type ConquestRequest = Schemas['ConquestRequest']
export type FortifyRequest = Schemas['FortifyRequest']

// --- Kamp ---

/** One pair of dice the server compared, and who won it. */
export type DiceComparisonDto = Schemas['DiceComparisonDto']
/** `comparisons` has one entry per pair, highest first. Dice without a pair are only in attackerDice/defenderDice. */
export type BattleRoundDto = Schemas['BlitzRoundDto']
export type AttackResultDto = Schemas['AttackResultDto']
export type BlitzResultDto = Schemas['BlitzResultDto']

// --- Cards and missions ---

/** `territoryIdentifier` is the card's slug for the territory, or null for a wild card. */
export type BonusCardDto = Schemas['BonusCardResponse']
export type TradeCardsRequest = Schemas['TradeCardsRequest']
/** `bonusTerritoryId` is the territory (state id) that got extra troops for a card showing it. */
export type TradeCardsResponse = Schemas['TradeCardsResponse']
/** What trading the cards would give. The order of the cards decides which one gives the bonus. */
export type TradePreviewResponse = Schemas['TradePreviewResponse']
/** The card trade rules, the same for every game (GET /api/rules/card-trades). */
export type CardTradeRulesResponse = Schemas['CardTradeRulesResponse']
export type MissionCardDto = Schemas['MissionCardResponse']

// --- SignalR (hand-written: the hub is not in OpenAPI) ---

/** Sent by the hub after every change: the same shapes as GET /api/games/{id} and /territories. */
export interface GameUpdate {
  game: GameDto
  territories: TerritoryDto[]
}

/**
 * Sent to the hub by the current player when they pick territories, so the others can follow along.
 * Both null clears the selection.
 */
export interface SelectTerritoriesRequest {
  sourceTerritoryId: string | null
  targetTerritoryId: string | null
}

/**
 * Sent by the hub to the other players when the current player picks territories. Under fog of
 * war the backend leaves out (null) the territories the receiver cannot see.
 */
export interface TerritorySelectionDto extends SelectTerritoriesRequest {
  gameId: string
  playerId: string
}

/** Why the player got cards: for a conquest in their turn, or from a player they knocked out. */
export type CardsReceivedReason = 'Conquest' | 'Elimination'

/**
 * Only sent to the player who got new cards, never to the whole game. Holds only the new cards,
 * not the whole hand, and is not sent again after a reload.
 */
export interface CardsReceivedDto {
  gameId: string
  cards: BonusCardDto[]
  reason: CardsReceivedReason
}

/**
 * Sent by the hub to the other participants when a player rolls the dice in a single attack (not
 * blitz), right before GameUpdated for the same attack. The troop counts are from before the roll, so the dice can
 * be shown before the result is seen on the map. Under fog of war only those who can see both territories get it
 * (the defender always does). Territory ids are state ids (TerritoryDto.id).
 */
export interface AttackRolledDto {
  gameId: string
  attackerPlayerId: string
  defenderPlayerId: string | null
  fromTerritoryId: string
  toTerritoryId: string
  fromTroopsBefore: number
  toTroopsBefore: number
  round: BattleRoundDto
  territoryConquered: boolean
}
