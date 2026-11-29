// Every DTO from the backend's openapi.json. src/types/backend.d.ts is generated with `npm run gen:api`
// and must not be edited by hand: run the command again when the backend's contract changes.
// Usage: `type Game = Schemas['GameDetailResponse']`.
import type { components } from '../types/backend'

export type Schemas = components['schemas']
