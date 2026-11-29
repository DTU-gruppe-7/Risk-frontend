import { describe, expect, it } from 'vitest'
import { lobbyPlayerName } from './playerName'
import type { LobbyPlayerDto } from './types'

describe('lobbyPlayerName', () => {
  it('uses the user name', () => {
    expect(lobbyPlayerName({ userName: 'alice' } as LobbyPlayerDto)).toBe('alice')
  })

  it('falls back when the user name is missing', () => {
    expect(lobbyPlayerName({ userName: '' } as LobbyPlayerDto)).toBe('Ukendt spiller')
  })
})
