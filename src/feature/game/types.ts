// Spillets typer. REST-DTO'erne kommer fra backendens openapi.json (src/types/backend.d.ts,
// `npm run gen:api`), så en ændring i backenden viser sig som en typefejl ved `npm run build`.
// Navnene er frontendens egne, så komponenterne ikke skal kende backendens klassenavne.
//
// Typerne for SignalR-beskederne nederst er håndskrevne, fordi hubben ikke indgår i OpenAPI.
// De skal matche backendens GameHub/IGameClient, men bygger på de genererede typer, hvor det går.
import type { Schemas } from '../../api/schema'

// --- Enums (strenge med C#-navnene, fordi backenden bruger JsonStringEnumConverter) ---

export type GameStatus = Schemas['GameState']
export type GamePhase = Schemas['GamePhase']
/** 'Fixed': et sæts værdi afhænger af kortene. 'Progressive': hvert byttet sæt giver mere end det forrige. */
export type CardTradeMode = Schemas['CardTradeMode']
export type GameVictoryMode = Schemas['GameVictoryMode']
export type BattleSide = Schemas['BattleSide']
export type BonusCardType = Schemas['BonusCardType']

// --- Spillet ---

/** `mustTradeCards` er kun true for den aktuelle spiller, når backenden ikke lader dem fortsætte uden at bytte. */
export type PlayerDto = Schemas['PlayerSummaryResponse']
export type TerritoryDto = Schemas['TerritoryResponse']
export type GameSettingsDto = Schemas['GameSettingResponse']
/** `round` tælles fra 1. `upcomingTradeValues` er tom ved fast bonus. */
export type GameDto = Schemas['GameDetailResponse']
/** En erobring, der venter på, at angriberen flytter tropper ind. Territorie-id'er er state-id'er (TerritoryDto.id). */
export type PendingConquestDto = Schemas['PendingConquestResponse']

// --- Lobbyen ---

/** En spiller, som spillisten sender den: `id` er spillerens id (ikke brugerens) og bruges til at forlade spillet. */
export type LobbyPlayerDto = Schemas['LobbyPlayerResponse']
/** `turnTimeLimit` er sekunder pr. tur, 0 = ingen grænse. `players` er sorteret efter turrækkefølge. */
export type GameSummaryDto = Schemas['GameSummaryResponse']
/** Med `color` joiner værten i samme request. */
export type CreateGameRequest = Schemas['CreateGameRequest']
export type JoinGameRequest = Schemas['JoinGameRequest']

// --- Handlinger (territorie-id'er er state-id'er, TerritoryDto.id, ikke kortets slugs) ---

export type DeployTroopsRequest = Schemas['DeployTroopsRequest']
/** Afslutter den aktuelle fase. Skal nævne den næste fase, så en gentaget request ikke kan springe én over. */
export type SetPhaseRequest = Schemas['SetPhaseRequest']
/**
 * `attackingTroopsCount` er angriberens terninger: 1-3 og færre end tropperne i territoriet.
 * `defendingTroopsCount` er udeladt: backenden ignorerer det og bestemmer selv forsvarerens terninger.
 */
export type AttackRequest = Omit<Schemas['AttackRequest'], 'defendingTroopsCount'>
export type BlitzRequest = Schemas['BlitzRequest']
/** Flytter tropper ind i et netop erobret territorie, hvilket afslutter erobringen. */
export type ConquestRequest = Schemas['ConquestRequest']
export type FortifyRequest = Schemas['FortifyRequest']

// --- Kamp ---

/** Ét par terninger, serveren sammenlignede, og hvem der vandt det. */
export type DiceComparisonDto = Schemas['DiceComparisonDto']
/** `comparisons` er ét pr. par, højeste først. Terninger uden par står kun i attackerDice/defenderDice. */
export type BattleRoundDto = Schemas['BlitzRoundDto']
export type AttackResultDto = Schemas['AttackResultDto']
export type BlitzResultDto = Schemas['BlitzResultDto']

// --- Kort og missioner ---

/** `territoryIdentifier` er kortets slug for territoriet, eller null for et joker-kort. */
export type BonusCardDto = Schemas['BonusCardResponse']
export type TradeCardsRequest = Schemas['TradeCardsRequest']
/** `bonusTerritoryId` er det territorie (state-id), der fik ekstra tropper for et kort, der viser det. */
export type TradeCardsResponse = Schemas['TradeCardsResponse']
/** Hvad et bytte af kortene ville give. Rækkefølgen af kortene afgør, hvilket der giver bonussen. */
export type TradePreviewResponse = Schemas['TradePreviewResponse']
/** Reglerne for kortbytte, ens for alle spil (GET /api/rules/card-trades). */
export type CardTradeRulesResponse = Schemas['CardTradeRulesResponse']
export type MissionCardDto = Schemas['MissionCardResponse']

// --- SignalR (håndskrevne: hubben er ikke i OpenAPI) ---

/** Sendes af hubben efter hver ændring: samme former som GET /api/games/{id} og /territories. */
export interface GameUpdate {
  game: GameDto
  territories: TerritoryDto[]
}

/**
 * Sendes til hubben af den aktuelle spiller, når de vælger territorier, så de andre kan følge med.
 * Begge null rydder valget.
 */
export interface SelectTerritoriesRequest {
  sourceTerritoryId: string | null
  targetTerritoryId: string | null
}

/**
 * Sendes af hubben til de andre spillere, når den aktuelle spiller vælger territorier. Med fog of
 * war udelader backenden (null) de territorier, modtageren ikke kan se.
 */
export interface TerritorySelectionDto extends SelectTerritoriesRequest {
  gameId: string
  playerId: string
}

/** Hvorfor spilleren fik kort: for en erobring i sin tur, eller fra en spiller, de slog ud. */
export type CardsReceivedReason = 'Conquest' | 'Elimination'

/**
 * Sendes kun til den spiller, der fik nye kort, aldrig til hele spillet. Indeholder kun de nye kort,
 * ikke hele hånden, og sendes ikke igen efter en genindlæsning.
 */
export interface CardsReceivedDto {
  gameId: string
  cards: BonusCardDto[]
  reason: CardsReceivedReason
}

/**
 * Sendes af hubben til de andre deltagere, når en spiller kaster terninger i et enkelt angreb (ikke
 * blitz), lige før GameUpdated for samme angreb. Troppetallene er fra før kastet, så terningerne kan
 * vises, før resultatet ses på kortet. Med fog of war får kun de, der kan se begge territorier, den
 * (forsvareren får den altid). Territorie-id'er er state-id'er (TerritoryDto.id).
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
