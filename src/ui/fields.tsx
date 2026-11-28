import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'

export function FieldLabel({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-2">
      <span className="text-sm font-medium text-stone-200">{children}</span>
      {hint && <span className="text-xs text-stone-400">{hint}</span>}
    </div>
  )
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & {
  label: string
  /** Shown under the field in red, and marks the field invalid. */
  error?: string
  /** Shown to the right of the label, e.g. a link. */
  labelAction?: ReactNode
  /** Ids of other elements that describe the field, e.g. a checklist below it. */
  describedBy?: string
}

const INPUT =
  'w-full rounded-xl border bg-black/30 px-3 py-2.5 text-stone-50 transition outline-none placeholder:text-stone-500 focus:ring-2'

function inputClass(invalid: boolean) {
  return `${INPUT} ${
    invalid
      ? 'border-red-400/60 focus:border-red-300/70 focus:ring-red-400/25'
      : 'border-white/10 hover:border-white/20 focus:border-amber-300/60 focus:ring-amber-300/25'
  }`
}

/** A labelled text input in the app's style, with its error message tied to it for screen readers. */
export function TextField({ label, error, labelAction, describedBy, id, ...props }: FieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div>
      <FieldHeader inputId={inputId} label={label} action={labelAction} />
      <input
        {...props}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={joinIds(error && errorId, describedBy)}
        className={inputClass(!!error)}
      />
      <FieldError id={errorId} error={error} />
    </div>
  )
}

/** A password input with a button that shows the password, so a typo can be seen before submitting. */
export function PasswordField({
  label,
  error,
  labelAction,
  describedBy,
  id,
  ...props
}: Omit<FieldProps, 'type'>) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <FieldHeader inputId={inputId} label={label} action={labelAction} />
      <div className="relative">
        <input
          {...props}
          id={inputId}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={joinIds(error && errorId, describedBy)}
          className={`${inputClass(!!error)} pr-20`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-controls={inputId}
          className="absolute inset-y-1.5 right-1.5 rounded-lg px-2.5 text-xs font-medium text-stone-300 transition hover:bg-white/10 hover:text-amber-100"
        >
          {visible ? 'Skjul' : 'Vis'}
        </button>
      </div>
      <FieldError id={errorId} error={error} />
    </div>
  )
}

function FieldHeader({
  inputId,
  label,
  action,
}: {
  inputId: string
  label: string
  action?: ReactNode
}) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label htmlFor={inputId} className="text-sm font-medium text-stone-200">
        {label}
      </label>
      {action}
    </div>
  )
}

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null
  return (
    <p id={id} className="mt-1.5 text-sm text-red-300">
      {error}
    </p>
  )
}

function joinIds(...ids: (string | false | undefined)[]) {
  const joined = ids.filter(Boolean).join(' ')
  return joined || undefined
}
