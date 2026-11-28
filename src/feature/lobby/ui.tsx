import type { ReactNode } from 'react'
import { PLAYER_COLORS, type PlayerColor } from './playerColors'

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

export function ColorPicker({
  value,
  onChange,
  size = 'md',
  disabledColors = [],
}: {
  value: string
  onChange: (value: PlayerColor) => void
  size?: 'sm' | 'md'
  /** Colours other players have taken. Shown faded and cannot be picked. */
  disabledColors?: readonly string[]
}) {
  const dot = size === 'sm' ? 'h-6 w-6' : 'h-8 w-8'
  return (
    <div role="radiogroup" aria-label="Farve" className="flex flex-wrap gap-2">
      {PLAYER_COLORS.map((color) => {
        const taken = disabledColors.includes(color.value)
        const selected = !taken && color.value === value
        return (
          <button
            key={color.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={taken ? `${color.label} (optaget)` : color.label}
            title={taken ? `${color.label} er optaget` : color.label}
            disabled={taken}
            onClick={() => onChange(color.value)}
            style={{ backgroundColor: color.value }}
            className={`${dot} relative rounded-full border-2 shadow-inner transition ${
              taken
                ? 'cursor-not-allowed border-black/40 opacity-20'
                : selected
                  ? 'scale-110 border-amber-100 ring-2 ring-amber-300/70 ring-offset-2 ring-offset-stone-950'
                  : 'border-black/40 opacity-80 hover:scale-110 hover:opacity-100'
            }`}
          />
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
