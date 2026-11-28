import type { ReactNode } from 'react'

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

export function ErrorText({ error }: { error: Error }) {
  return (
    <Alert tone="error" className="mt-3">
      {error.message}
    </Alert>
  )
}
