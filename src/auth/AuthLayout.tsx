import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import MapBackdrop from '../feature/map/MapBackdrop'
import { mapQuery } from '../feature/map/queries'
import { Panel } from '../ui/Panel'

/**
 * The frame around the login pages: the same blurred board, wordmark and frosted panel as the lobby.
 * The route loader fetches the map, but these pages must work even if it fails, so the backdrop is
 * only drawn once the map is there.
 */
export function AuthLayout({
  title,
  eyebrow,
  children,
  footer,
}: {
  title: string
  eyebrow?: string
  children: ReactNode
  /** Links under the panel, e.g. "Opret en bruger". */
  footer?: ReactNode
}) {
  const map = useQuery(mapQuery())

  return (
    <div className="relative min-h-screen bg-stone-950 text-stone-100">
      {map.data && <MapBackdrop />}

      <main className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-4 py-10">
        <header className="text-center">
          <p className="text-xs font-semibold tracking-[0.35em] text-amber-300/80 uppercase">
            Verdensherredømme venter
          </p>
          <h1 className="mt-2 font-serif text-5xl font-bold tracking-[0.15em] text-amber-50 drop-shadow-[0_4px_24px_rgb(0_0_0/0.8)] sm:text-6xl">
            RISK
          </h1>
        </header>

        <Panel title={title} eyebrow={eyebrow}>
          {children}
        </Panel>

        {footer && <div className="text-center text-sm text-stone-300">{footer}</div>}
      </main>
    </div>
  )
}

/** A gold text link, used in the panels and under them. */
export const linkClass =
  'font-medium text-amber-200 underline decoration-amber-200/30 underline-offset-4 transition hover:text-amber-100 hover:decoration-amber-100'
