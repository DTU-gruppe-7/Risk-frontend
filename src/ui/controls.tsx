/** A row of buttons where exactly one is chosen. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-lg bg-black/30 p-1">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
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
  )
}

/** Cards side by side where exactly one is chosen, each with a title and a short explanation. */
export function ChoiceCards<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: T; title: string; description: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`rounded-xl border p-3 text-left transition ${
              selected
                ? 'border-amber-300/60 bg-amber-300/15'
                : 'border-white/10 bg-black/20 hover:border-white/20'
            }`}
          >
            <span className="block font-serif text-stone-50">{option.title}</span>
            <span className="block text-xs text-stone-400">{option.description}</span>
          </button>
        )
      })}
    </div>
  )
}

/** An on/off switch with a title and a one-line explanation. */
export function Toggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center justify-between gap-4 rounded-xl border p-3 text-left transition ${
        checked
          ? 'border-amber-300/40 bg-amber-300/10'
          : 'border-white/10 bg-black/20 hover:border-white/20'
      }`}
    >
      <span>
        <span className="block text-sm font-medium text-stone-100">{title}</span>
        <span className="block text-xs text-stone-400">{description}</span>
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? 'bg-amber-400' : 'bg-stone-700'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-stone-50 shadow transition-all ${
            checked ? 'left-5.5' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  )
}

const STEP_BUTTON =
  'grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-base leading-none transition hover:bg-white/15 disabled:opacity-30 disabled:hover:bg-white/5'

interface TroopPickerProps {
  label: string
  min?: number
  max: number
  value: number
  onChange: (value: number) => void
}

/** Picks a number with a slider, and − and + for a single step. */
export function TroopPicker({ label, min = 1, max, value, onChange }: TroopPickerProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-baseline justify-between text-xs text-stone-400">
        {label}
        <span className="text-base font-bold text-amber-100 tabular-nums">{value}</span>
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`${label}: færre`}
          className={STEP_BUTTON}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
        >
          −
        </button>
        <input
          type="range"
          aria-label={label}
          className="min-w-0 flex-1 accent-amber-400"
          min={min}
          max={max}
          value={value}
          disabled={min >= max}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <button
          type="button"
          aria-label={`${label}: flere`}
          className={STEP_BUTTON}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
        >
          +
        </button>
      </div>
    </div>
  )
}
