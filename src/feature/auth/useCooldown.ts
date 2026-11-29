import { useEffect, useState } from 'react'

/**
 * Seconds left before an action may be repeated, e.g. "send the mail again". The backend sends at
 * most one mail of each kind per address per minute, so the button waits as long.
 */
export function useCooldown(seconds: number, startActive = false) {
  const [until, setUntil] = useState(() => (startActive ? Date.now() + seconds * 1000 : 0))
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (until <= now) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [until, now])

  const remaining = Math.max(0, Math.ceil((until - now) / 1000))
  return {
    remaining,
    start: () => {
      const start = Date.now()
      setNow(start)
      setUntil(start + seconds * 1000)
    },
  }
}
