import { playerName } from '../playerName'
import type { GameDto, PlayerDto } from '../types'
import BackToLobbyLink from './BackToLobbyLink'
import { SidePanel } from '../../../ui/panels'

/** The result of a finished game. A game the host ended early has no winner. */
export default function GameOver({ game, me }: { game: GameDto; me: PlayerDto | undefined }) {
  const winner = game.players.find((player) => player.id === game.winnerId)

  return (
    <SidePanel title="Spillet er slut">
      {winner && (
        <p className="text-lg">
          {winner.id === me?.id ? 'Du har vundet!' : `${playerName(winner)} har vundet.`}
        </p>
      )}
      {game.state === 'Concluding' && (
        <p className="text-sm text-stone-400">
          Spillet afsluttes, når alle spillere har set resultatet.
        </p>
      )}
      <BackToLobbyLink />
    </SidePanel>
  )
}
