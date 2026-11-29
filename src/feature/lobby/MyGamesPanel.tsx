import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { myFinishedGamesQuery } from './queries'
import type { GameSummaryDto } from './types'
import { lobbyPlayerName } from './playerName'
import { ErrorText } from '../../ui/feedback'
import { Panel } from '../../ui/panels'

type Tab = 'inProgress' | 'finished'

const TABS: { id: Tab; label: string }[] = [
  { id: 'inProgress', label: 'Igangværende' },
  { id: 'finished', label: 'Afsluttede' },
]

/** The user's own games: the started ones to get back into, and the finished ones to look at. */
export default function MyGamesPanel({
  inProgressGames,
  currentUserId,
}: {
  inProgressGames: GameSummaryDto[]
  currentUserId: string | undefined
}) {
  const [tab, setTab] = useState<Tab>('inProgress')

  return (
    <Panel eyebrow="I felten" title="Dine spil">
      <div
        role="tablist"
        aria-label="Dine spil"
        className="mb-4 flex gap-1 rounded-lg bg-black/30 p-1"
      >
        {TABS.map((option) => {
          const selected = option.id === tab
          return (
            <button
              key={option.id}
              id={`my-games-tab-${option.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="my-games-panel"
              onClick={() => setTab(option.id)}
              className={`flex-1 rounded-md px-2 py-1.5 text-sm transition ${
                selected
                  ? 'bg-amber-400/90 font-semibold text-stone-950 shadow'
                  : 'text-stone-300 hover:bg-white/10 hover:text-stone-100'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <div id="my-games-panel" role="tabpanel" aria-labelledby={`my-games-tab-${tab}`}>
        {tab === 'inProgress' ? (
          <InProgressGames games={inProgressGames} currentUserId={currentUserId} />
        ) : (
          // Only mounted while the tab is open, so finished games are fetched when it is opened.
          <FinishedGames currentUserId={currentUserId} />
        )}
      </div>
    </Panel>
  )
}

function InProgressGames({
  games,
  currentUserId,
}: {
  games: GameSummaryDto[]
  currentUserId: string | undefined
}) {
  if (games.length === 0)
    return <p className="text-sm text-stone-400">Du er ikke med i nogen igangværende spil.</p>

  return (
    <ul className="flex flex-col gap-2">
      {games.map((game) => (
        <GameRow
          key={game.id}
          game={game}
          details={<Opponents game={game} currentUserId={currentUserId} />}
          link={
            <Link
              to="/games/$gameId"
              params={{ gameId: game.id }}
              className="rounded-lg bg-amber-500 px-4 py-1.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-400"
            >
              {game.state === 'Concluding' ? 'Se resultat' : 'Fortsæt'}
            </Link>
          }
        />
      ))}
    </ul>
  )
}

function FinishedGames({ currentUserId }: { currentUserId: string | undefined }) {
  const { data: games, isLoading, error } = useQuery(myFinishedGamesQuery())

  if (isLoading) return <p className="text-sm text-stone-400">Henter afsluttede spil…</p>
  if (error) return <ErrorText error={error} />
  if (!games || games.length === 0)
    return <p className="text-sm text-stone-400">Du har ikke nogen afsluttede spil endnu.</p>

  return (
    <ul className="flex flex-col gap-2">
      {games.map((game) => (
        <GameRow
          key={game.id}
          game={game}
          badge={<ResultBadge game={game} currentUserId={currentUserId} />}
          details={
            <>
              <Opponents game={game} currentUserId={currentUserId} />
              {game.endedAt && (
                <span className="block text-xs text-stone-500">
                  Afsluttet {endedFormat.format(new Date(game.endedAt))}
                </span>
              )}
            </>
          }
          link={
            <Link
              to="/games/$gameId"
              params={{ gameId: game.id }}
              className="shrink-0 rounded-lg border border-white/15 px-4 py-1.5 text-sm text-stone-200 transition hover:bg-white/10"
            >
              Se spil
            </Link>
          }
        />
      ))}
    </ul>
  )
}

function GameRow({
  game,
  badge,
  details,
  link,
}: {
  game: GameSummaryDto
  badge?: ReactNode
  details: ReactNode
  link: ReactNode
}) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 px-4 py-3 transition hover:border-amber-200/25">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-serif text-stone-50">
          <span>
            Spil <span className="font-mono text-sm">{game.id.slice(0, 8)}</span>
          </span>
          {badge}
        </p>
        <div className="mt-0.5 text-sm text-stone-400">{details}</div>
      </div>
      {link}
    </li>
  )
}

/**
 * Who the user played against, or every player when the user only hosted. The winner, if any,
 * is marked, so a loss shows who won.
 */
function Opponents({
  game,
  currentUserId,
}: {
  game: GameSummaryDto
  currentUserId: string | undefined
}) {
  const plays = game.players.some((player) => player.userId === currentUserId)
  const shown = plays
    ? game.players.filter((player) => player.userId !== currentUserId)
    : game.players

  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span>{plays ? 'Mod' : 'Spillere:'}</span>
      {shown.map((player) => {
        const isWinner = player.id === game.winnerId
        return (
          <span
            key={player.id}
            className={`flex items-center gap-1.5 ${isWinner ? 'font-medium text-amber-200' : 'text-stone-300'}`}
          >
            <span
              aria-hidden
              className="h-2.5 w-2.5 rounded-full border border-black/40"
              style={{ backgroundColor: player.color }}
            />
            {lobbyPlayerName(player)}
            {isWinner && (
              <span className="text-xs text-amber-300/80" title="Vinder">
                ♛ vandt
              </span>
            )}
          </span>
        )
      })}
    </p>
  )
}

function ResultBadge({
  game,
  currentUserId,
}: {
  game: GameSummaryDto
  currentUserId: string | undefined
}) {
  const winner = game.players.find((player) => player.id === game.winnerId)
  const plays = game.players.some((player) => player.userId === currentUserId)

  const [label, className] = !winner
    ? ['Afbrudt', 'bg-white/10 text-stone-300']
    : winner.userId === currentUserId
      ? ['Du vandt', 'bg-amber-300/20 text-amber-200']
      : plays
        ? ['Tabt', 'bg-red-400/15 text-red-200']
        : ['Afgjort', 'bg-white/10 text-stone-300']

  return <span className={`rounded-full px-2 py-0.5 font-sans text-xs ${className}`}>{label}</span>
}

const endedFormat = new Intl.DateTimeFormat('da-DK', { dateStyle: 'medium', timeStyle: 'short' })
