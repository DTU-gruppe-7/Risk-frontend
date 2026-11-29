import { PLAYER_COLORS, type PlayerColor } from './playerColors'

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
