import type { ReactNode } from 'react'

/** A small number in a pill, e.g. how many cards a button opens. */
export function CountBadge({ children }: { children: ReactNode }) {
  return (
    // The dark ring keeps the badge visible on an amber background too, e.g. an open tab.
    <span className="min-w-5 rounded-full bg-amber-400/90 px-1.5 text-center text-xs leading-5 font-bold text-stone-950 tabular-nums ring-1 ring-stone-950/40">
      {children}
    </span>
  )
}

/** A small pill naming a rule that is on, e.g. "Fog of war". */
export function RuleBadge({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <span
      title={title}
      className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-stone-300"
    >
      {children}
    </span>
  )
}

/** A small round swatch in a player's colour. */
export function PlayerDot({ color, size = 'sm' }: { color: string; size?: 'sm' | 'md' }) {
  return (
    <span
      className={`shrink-0 rounded-full border border-white/40 ${size === 'md' ? 'h-4 w-4' : 'h-3 w-3'}`}
      // A soft glow in the same colour, so dark colours still stand out on the dark boxes.
      style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
    />
  )
}
