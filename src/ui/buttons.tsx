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

const BUTTON_STYLES = {
  primary:
    'bg-linear-to-b from-amber-300 to-amber-600 font-semibold text-stone-950 shadow-md shadow-amber-900/40 hover:brightness-110',
  secondary: 'border border-white/10 bg-white/5 text-stone-200 hover:bg-white/10',
}

const BUTTON_SIZES = {
  md: 'px-4 py-2',
  sm: 'px-3 py-1.5 text-sm',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof BUTTON_STYLES
  size?: keyof typeof BUTTON_SIZES
}

/** A compact button for the game's side bar. */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`rounded-xl transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100 ${BUTTON_SIZES[size]} ${BUTTON_STYLES[variant]}`}
      {...props}
    />
  )
}
