import { useEffect, useRef, type ReactNode } from 'react'
import { SectionHeading } from './panels'

/**
 * A modal box in the middle of the screen. Nothing behind it can be clicked, and Escape does not
 * close it: it stays until the player presses one of its own buttons, and the caller unmounts it.
 */
export function ModalDialog({
  eyebrow,
  title,
  children,
  actions,
}: {
  eyebrow?: string
  title: string
  children: ReactNode
  /** The buttons along the bottom edge. */
  actions: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="modal-dialog-title"
      // Escape must not close it: only its buttons do.
      onCancel={(event) => event.preventDefault()}
      // The browser can still close it, e.g. when Escape is pressed again right away. Open it again.
      onClose={(event) => {
        const element = event.currentTarget
        if (element.isConnected) element.showModal()
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-amber-100/20 bg-stone-950/90 p-6 text-stone-100 shadow-2xl ring-1 shadow-black/60 ring-white/5 backdrop-blur-md ring-inset backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {eyebrow && <SectionHeading>{eyebrow}</SectionHeading>}
      <h2 id="modal-dialog-title" className="mt-1 mb-4 font-serif text-2xl text-amber-50">
        {title}
      </h2>
      {children}
      <div className="mt-5 flex flex-wrap justify-end gap-2">{actions}</div>
    </dialog>
  )
}
