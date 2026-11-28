import type { ButtonHTMLAttributes } from 'react'

export function PrimaryButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`rounded-xl bg-linear-to-b from-amber-300 to-amber-600 px-5 py-3 font-serif text-lg font-semibold text-stone-950 shadow-lg shadow-amber-900/40 transition hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100 ${className}`}
    >
      {children}
    </button>
  )
}

/** A quieter button next to a primary one, e.g. "Send mail igen". */
export function SecondaryButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={`rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-stone-200 transition hover:border-amber-200/25 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  )
}
