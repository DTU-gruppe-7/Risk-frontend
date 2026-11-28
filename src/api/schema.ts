// Alle DTO'er fra backendens openapi.json. src/types/backend.d.ts genereres med `npm run gen:api`
// og må ikke rettes i hånden: kør kommandoen igen, når backendens kontrakt ændrer sig.
// Brug: `type Game = Schemas['GameDetailResponse']`.
import type { components } from '../types/backend'

export type Schemas = components['schemas']
