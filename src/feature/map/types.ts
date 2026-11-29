// ---- Ids (must match the backend) ----
export type TerritoryId = string
export type ContinentId =
  'north-america' | 'south-america' | 'europe' | 'africa' | 'asia' | 'australia'
export type PlayerId = string

// ---- Frontend: visual only ----
export interface Point {
  x: number
  y: number
}

export interface TerritoryGeometry {
  id: TerritoryId
  path: string // SVG "d" attribute
  labelPosition: Point // where the name + units are drawn
}

// ---- Backend: the static map (GET /api/map, seeded in the database) ----
export interface MapContinentDto {
  id: ContinentId
  name: string
  captureBonus: number
}

export interface MapTerritoryDto {
  id: TerritoryId
  continentId: ContinentId
  neighborIds: TerritoryId[]
}

export interface MapDto {
  continents: MapContinentDto[]
  territories: MapTerritoryDto[]
}

// The map in the shape Board uses it
export interface TerritoryInfo {
  id: TerritoryId
  continent: ContinentId
  adjacent: TerritoryId[]
}

// ---- Frontend: visual only ----
export type TerritoryNames = Record<TerritoryId, string>

// ---- Backend: game state (changes all the time) ----
export interface TerritoryState {
  stateId: string
  territoryId: TerritoryId
  ownerId: PlayerId | null // null = no owner yet
  units: number
  /** Fog of war: whether the player may see the territory. Computed per player in the backend. */
  visible: boolean
  /** Blizzard mode: impassable for the whole game. Public, always visible. */
  blizzard: boolean
}

export interface Player {
  id: PlayerId
  name: string
  color: string // f.eks. "#d33"
}

/** Territories another player has picked, drawn in that player's colour. */
export interface RemoteSelection {
  sourceId: TerritoryId | null
  targetId: TerritoryId | null
  color: string
}

export interface SeaRoute {
  from: TerritoryId
  to: TerritoryId
  path: string
}
