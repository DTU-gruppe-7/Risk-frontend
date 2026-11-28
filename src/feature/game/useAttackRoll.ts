import { useMutationState } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useState } from 'react'
import { queryKeys } from '../../api/query/queryKeys'
import { gameHub } from '../../realtime/gameHub'
import type { TerritoryState } from '../map/types'
import type { AttackRolledDto, BattleRoundDto } from './types'
import type { BattleReport, BattleVariables } from './useGameActions'

/** A single attack roll (not a blitz), from the moment the player rolls until the server answers. */
export interface AttackRoll {
  id: number
  /** The attacking and the attacked territory as they were when the player rolled. */
  from: TerritoryState
  to: TerritoryState
  attackerDiceCount: number
  /** The server decides the defender's dice, so their number is only known once it has answered. */
  defenderDiceCount: number | undefined
  /** The dice the server rolled; undefined while the roll is on its way. */
  round: BattleRoundDto | undefined
  failed: boolean
}

/** Observed rolls get negative ids, so they never clash with the ids of our own attacks (mutation ids). */
let lastObservedRollId = 0

/** Another player's roll as the hub sent it, with the two territories as they were before it. */
function observedRollOf(
  roll: AttackRolledDto,
  territories: TerritoryState[],
): AttackRoll | undefined {
  const find = (stateId: string) => territories.find((territory) => territory.stateId === stateId)
  const from = find(roll.fromTerritoryId)
  const to = find(roll.toTerritoryId)
  // The backend only sends rolls we may see, so this only happens if the board is not loaded yet.
  if (!from || !to) return undefined

  return {
    id: --lastObservedRollId,
    // GameUpdated for the same attack may already have arrived, so the owners and troops are taken
    // from the roll itself: the dice show the result, the territories must not show it before.
    from: { ...from, ownerId: roll.attackerPlayerId, units: roll.fromTroopsBefore },
    to: { ...to, ownerId: roll.defenderPlayerId, units: roll.toTroopsBefore },
    attackerDiceCount: roll.round.attackerDice.length,
    defenderDiceCount: roll.round.defenderDice.length,
    round: roll.round,
    failed: false,
  }
}

/** The latest attack roll another player made in this game while the page was open. */
function useObservedRoll(gameId: string, territories: TerritoryState[]) {
  const [observed, setObserved] = useState<{ roll: AttackRoll; receivedAt: number }>()

  const onAttackRolled = useEffectEvent((received: AttackRolledDto) => {
    if (received.gameId !== gameId) return
    const roll = observedRollOf(received, territories)
    if (roll) setObserved({ roll, receivedAt: Date.now() })
  })

  useEffect(() => gameHub.on('AttackRolled', (received) => onAttackRolled(received)), [])

  return observed
}

/** The player's own latest attack roll in this game, made while the page was open. */
function useOwnRoll(gameId: string): { roll: AttackRoll; submittedAt: number } | undefined {
  const [openedAt] = useState(() => Date.now())
  const attacks = useMutationState({
    filters: { mutationKey: queryKeys.games.battle(gameId), exact: true },
    select: (mutation) => ({
      id: mutation.mutationId,
      submittedAt: mutation.state.submittedAt,
      status: mutation.state.status,
      variables: mutation.state.variables as BattleVariables | undefined,
      report: mutation.state.data as BattleReport | undefined,
    }),
  })

  const latest = attacks.at(-1)
  const dice = latest?.variables?.dice
  if (!latest?.variables || dice === undefined || latest.submittedAt < openedAt) return undefined

  const round = latest.report?.rounds[0]
  return {
    submittedAt: latest.submittedAt,
    roll: {
      id: latest.id,
      from: latest.variables.from,
      to: latest.variables.to,
      attackerDiceCount: dice,
      defenderDiceCount: round?.defenderDice.length,
      round,
      failed: latest.status === 'error',
    },
  }
}

/**
 * The latest attack roll in this game, so it can be shown on the map: the player's own (the attack
 * itself is made from the side bar, see useGameActions) or another player's, which the hub sends to
 * everyone who may see it. Undefined when the player's latest attack was a blitz, and for attacks
 * made before the page was opened, so an old roll is not shown again.
 */
export function useAttackRoll(
  gameId: string,
  territories: TerritoryState[],
): AttackRoll | undefined {
  const own = useOwnRoll(gameId)
  const observed = useObservedRoll(gameId, territories)
  if (own && observed) return own.submittedAt >= observed.receivedAt ? own.roll : observed.roll
  return own?.roll ?? observed?.roll
}
