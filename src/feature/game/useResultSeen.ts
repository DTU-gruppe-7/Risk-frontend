import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { acknowledgeResult } from './api'
import type { GameDto, PlayerDto } from './types'

/**
 * Whether to show the result of the won game, and closing it. The server remembers which players
 * have seen it, so it is not shown again on another device. A host who only watches is not
 * remembered, and sees it until they close it.
 */
export function useResultSeen(gameId: string, game: GameDto, me: PlayerDto | undefined) {
  const [isClosed, setIsClosed] = useState(false)
  const seen = useMutation({ mutationFn: () => acknowledgeResult(gameId) })

  const markSeen = async () => {
    setIsClosed(true)
    if (!me) return
    try {
      await seen.mutateAsync()
    } catch {
      // The dialog stays closed. Without the server's note it is shown again on the next visit.
    }
  }

  return {
    isOpen: game.state === 'Concluding' && !isClosed && !me?.hasSeenResult,
    markSeen,
  }
}
