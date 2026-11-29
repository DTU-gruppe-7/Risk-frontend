import type { ReactNode } from 'react'

/** The thin gold line along the top edge of every frosted box. */
function GoldEdge({ inset }: { inset: string }) {
  return (
    <div
      className={`pointer-events-none absolute ${inset} top-0 h-px bg-linear-to-r from-transparent via-amber-300/50 to-transparent`}
    />
  )
}

/** A frosted panel floating over the map. Used by the lobby and the login pages. */
export function Panel({
  title,
  eyebrow,
  children,
  className = '',
}: {
  title: string
  eyebrow?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={`relative rounded-2xl border border-amber-100/15 bg-stone-950/60 p-6 shadow-2xl ring-1 shadow-black/60 ring-white/5 backdrop-blur-md ring-inset ${className}`}
    >
      <GoldEdge inset="inset-x-6" />
      <header className="mb-5">
        {eyebrow && (
          <p className="text-xs font-semibold tracking-[0.2em] text-amber-300/70 uppercase">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-2xl text-amber-50">{title}</h2>
      </header>
      {children}
    </section>
  )
}

/** Frosted glass with a thin gold line along the top edge, shared by the boxes in the game. */
const GLASS =
  'relative rounded-2xl border border-amber-100/15 bg-stone-950/75 text-stone-100 shadow-2xl ring-1 shadow-black/50 ring-white/5 backdrop-blur-md ring-inset'

/** The small, spaced-out heading used above a box or a part of one. */
export function SectionHeading({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <h3
      className={`text-[0.7rem] font-semibold tracking-[0.18em] text-amber-300/80 uppercase ${className}`}
    >
      {children}
    </h3>
  )
}

/** A box in the game's side bar, e.g. the player list or the cards. */
export function SidePanel(props: { title: string; badge?: ReactNode; children: ReactNode }) {
  return (
    <section className={`${GLASS} flex flex-col gap-2.5 p-3`}>
      <GoldEdge inset="inset-x-5" />
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-serif text-lg text-amber-50">{props.title}</h2>
        {props.badge}
      </header>
      {props.children}
    </section>
  )
}

/** The box with the controls for the current phase, at the top of the side bar. */
export function ActionBox(props: { title?: string; badge?: ReactNode; children: ReactNode }) {
  return (
    <section className={`${GLASS} flex flex-col gap-2.5 p-3 text-sm`}>
      <GoldEdge inset="inset-x-5" />
      {/* A box without a title brings its own heading. */}
      {props.title && (
        <header className="flex items-baseline justify-between gap-2">
          <SectionHeading>{props.title}</SectionHeading>
          {props.badge}
        </header>
      )}
      {props.children}
    </section>
  )
}
