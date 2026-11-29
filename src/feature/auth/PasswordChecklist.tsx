import type { PasswordRequirement } from './passwordRequirements'

/** The password rules under the password field, updated on every keystroke. */
export function PasswordChecklist({
  id,
  requirements,
}: {
  id: string
  requirements: PasswordRequirement[]
}) {
  return (
    <div id={id} className="mt-3 rounded-xl border border-white/10 bg-black/20 p-3">
      <ul aria-live="polite" className="space-y-1.5 text-sm">
        {requirements.map((requirement) => (
          <Item key={requirement.id} requirement={requirement} />
        ))}
      </ul>
      <p className="mt-2.5 border-t border-white/5 pt-2.5 text-xs text-stone-400">
        Tip: En sætning på flere ord er let at huske og svær at gætte. Du behøver ikke tal, store
        bogstaver eller tegn.
      </p>
    </div>
  )
}

function Item({ requirement }: { requirement: PasswordRequirement }) {
  const { id, label, status, detail } = requirement
  // While the password is still too short, the length is progress, not an error.
  const progress = id === 'length' && status === 'unmet'

  const look =
    status === 'met'
      ? { icon: '✓', className: 'text-emerald-300', sr: 'opfyldt' }
      : progress
        ? { icon: '…', className: 'text-amber-200', sr: 'ikke opfyldt endnu' }
        : status === 'unmet'
          ? { icon: '✗', className: 'text-red-300', sr: 'ikke opfyldt' }
          : { icon: '•', className: 'text-stone-500', sr: 'ikke tjekket endnu' }

  return (
    <li className={`flex items-center gap-2 ${look.className}`}>
      <span aria-hidden className="w-4 text-center font-semibold">
        {look.icon}
      </span>
      <span className={status === 'idle' ? 'text-stone-400' : undefined}>{label}</span>
      {id === 'length' && status !== 'idle' && (
        <span className="ml-auto text-xs text-stone-400 tabular-nums">{detail}</span>
      )}
      <span className="sr-only">({look.sr})</span>
    </li>
  )
}
