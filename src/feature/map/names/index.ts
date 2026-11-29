import type { TerritoryNames } from '../types'
import { namesDa } from './da'

// Adding a language = one new file and one new entry here. No caller changes.
export const territoryNames = {
  da: namesDa,
} satisfies Record<string, TerritoryNames>
