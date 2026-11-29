import { useNavigate } from '@tanstack/react-router'
import { playerName } from '../playerName'
import type { GameDto, PlayerDto } from '../types'
import { PrimaryButton, SecondaryButton } from '../../../ui/buttons'
import { ModalDialog } from '../../../ui/dialogs'

/**
 * The result of a won game, shown to everyone in it. Both buttons tell the server the player has
 * seen it (see useResultSeen); the game is only finished once every player still in it has.
 */
export default function GameOverDialog({
  game,
  me,
  onSeen,
}: {
  game: GameDto
  me: PlayerDto | undefined
  /** Closes the dialog and tells the server. Resolves once the server has answered. */
  onSeen: () => Promise<void>
}) {
  const navigate = useNavigate()
  const winner = game.players.find((player) => player.id === game.winnerId)
  const isWinner = winner !== undefined && winner.id === me?.id

  const backToLobby = async () => {
    // Waits for the server, so the lobby already lists the game as it is now. Goes on anyway.
    try {
      await onSeen()
    } finally {
      void navigate({ to: '/' })
    }
  }

  return (
    <ModalDialog
      eyebrow="Spillet er slut"
      title={
        isWinner
          ? 'Du har vundet!'
          : winner
            ? `${playerName(winner)} har vundet`
            : 'Spillet er slut'
      }
      actions={
        <>
          <SecondaryButton onClick={() => void backToLobby()}>
            Vend tilbage til lobbyen
          </SecondaryButton>
          <PrimaryButton type="button" autoFocus onClick={() => void onSeen()}>
            OK
          </PrimaryButton>
        </>
      }
    >
      <p className="text-sm text-stone-300">
        {isWinner && 'Tillykke! Du har sejret over dine modstandere. '}
        {me && !isWinner && 'Bedre held næste gang. '}
        Tryk OK for at se kortet, som det endte.
      </p>
    </ModalDialog>
  )
}
