import { useEffect, useEffectEvent, useRef, type AnimationEvent, type ReactNode } from 'react'

/**
 * The box is removed this long after it was shown, even if its animation never ends: e.g. when the
 * keyframes are missing or the animation is cancelled. A bit longer than animate-announcement
 * (2.8s, see index.css), so the animation normally ends it.
 */
export const ANNOUNCEMENT_FALLBACK_MS = 3500

interface AnnouncementProps {
  /** The colour of the frame, e.g. the colour of the player it is about. */
  borderColor?: string
  /** How much to scale the box, following the width the map is drawn at. */
  scale: number
  /** Called once when the box has faded out. */
  onDone: () => void
  children: ReactNode
}

/**
 * A box that briefly pops up in the middle of the map and fades out by itself, e.g. whose turn it
 * now is. Place it in an announcement layer on top of the map (see GamePage); it never blocks the
 * clicks on the map. Give it a new key to start the animation over.
 */
export default function Announcement({ borderColor, scale, onDone, children }: AnnouncementProps) {
  // onDone may take the next announcement from a queue (see useHand), so it must only run once.
  const isDone = useRef(false)
  const finish = () => {
    if (isDone.current) return
    isDone.current = true
    onDone()
  }
  const finishLate = useEffectEvent(finish)

  useEffect(() => {
    const timer = setTimeout(() => finishLate(), ANNOUNCEMENT_FALLBACK_MS)
    return () => clearTimeout(timer)
  }, [])

  // Only the box's own animation, not one inside it.
  const onOwnAnimationOver = (event: AnimationEvent) => {
    if (event.target === event.currentTarget) finish()
  }

  return (
    <div
      role="status"
      className="flex animate-announcement flex-col items-center gap-2 rounded-2xl border-2 border-amber-100/20 bg-stone-950/85 px-10 py-5 text-stone-100 shadow-2xl ring-1 ring-white/5 backdrop-blur-sm ring-inset"
      style={{ borderColor, zoom: scale }}
      // React has no onAnimationCancel; the fallback timer covers a cancelled animation.
      onAnimationEnd={onOwnAnimationOver}
    >
      {children}
    </div>
  )
}
