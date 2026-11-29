import type { ReactNode } from 'react'
import { describeError } from '../api/errorMessages'

const TONES = {
  error: 'border-red-400/20 bg-red-950/60 text-red-200',
  success: 'border-emerald-400/20 bg-emerald-950/50 text-emerald-100',
  info: 'border-amber-200/15 bg-amber-950/30 text-amber-50',
} as const

/** A message box. Errors are announced to screen readers at once, the others politely. */
export function Alert({
  tone,
  children,
  className = '',
}: {
  tone: keyof typeof TONES
  children: ReactNode
  className?: string
}) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-lg border px-3 py-2 text-sm ${TONES[tone]} ${className}`}
    >
      {children}
    </div>
  )
}

/** Shows why a form was rejected, below the form, in Danish. */
export function ErrorText({ error }: { error: Error }) {
  return (
    <Alert tone="error" className="mt-3">
      {describeError(error)}
    </Alert>
  )
}

/** Shows why the backend rejected an action, compactly and in Danish. Renders nothing without an error. */
export function InlineError({ error }: { error: Error | null }) {
  return (
    error && (
      <p role="alert" className="rounded-lg bg-red-950/60 px-2.5 py-1.5 text-sm text-red-200">
        {describeError(error)}
      </p>
    )
  )
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-snug text-stone-300">{children}</p>
}
