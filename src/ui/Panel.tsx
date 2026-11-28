import type { ReactNode } from 'react'

/** A frosted panel floating over the map. Used by the lobby and the login pages. */
export function Panel({
  title,
  eyebrow,
  action,
  children,
  className = '',
}: {
  title: string
  eyebrow?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={`relative rounded-2xl border border-amber-100/15 bg-stone-950/60 p-6 shadow-2xl ring-1 shadow-black/60 ring-white/5 backdrop-blur-md ring-inset ${className}`}
    >
      {/* thin gold line along the top edge */}
      <div className="absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-amber-300/50 to-transparent" />
      <header className="mb-5 flex items-end justify-between gap-3">
        <div>
          {eyebrow && (
            <p className="text-xs font-semibold tracking-[0.2em] text-amber-300/70 uppercase">
              {eyebrow}
            </p>
          )}
          <h2 className="font-serif text-2xl text-amber-50">{title}</h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}
