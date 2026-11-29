import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { missionsQuery } from './queries'

const storageKey = (gameId: string) => `risk.missionSeen.${gameId}`

/** Storage can be unavailable (private browsing, blocked site data), so every access is guarded. */
function hasSeenMission(gameId: string) {
  try {
    return localStorage.getItem(storageKey(gameId)) === '1'
  } catch {
    return false
  }
}

function rememberMissionSeen(gameId: string) {
  try {
    localStorage.setItem(storageKey(gameId), '1')
  } catch {
    // Not being able to remember it only means the mission is shown again on the next visit.
  }
}

/**
 * The secret mission is shown to the player as the first thing in a game with missions, and stays
 * on screen until they press OK. That is remembered in this browser, so it is shown once per game.
 */
export function useMissionIntro(gameId: string, enabled: boolean) {
  const { data: missions = [] } = useQuery({ ...missionsQuery(gameId), enabled })
  const [isSeen, setIsSeen] = useState(() => hasSeenMission(gameId))

  const acknowledge = () => {
    rememberMissionSeen(gameId)
    setIsSeen(true)
  }

  return { missions, isOpen: enabled && !isSeen && missions.length > 0, acknowledge }
}
