import { useEffect, useState } from 'react'

/** userId and token from a link in an email (confirmation or password reset). */
export interface LinkParams {
  userId?: string
  token?: string
}

/**
 * Reads userId and token from the URL fragment (`#userId=…&token=…`). The backend puts them there
 * because the browser never sends the fragment to a server, so the token stays out of nginx's
 * access log and Referer headers. Links mailed before that change carried them in the query string,
 * which the route has already parsed into `fallback`.
 */
export function readLinkParams(hash: string, fallback: LinkParams): LinkParams {
  const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash)
  const userId = params.get('userId') || undefined
  const token = params.get('token') || undefined
  return userId && token ? { userId, token } : { userId: fallback.userId, token: fallback.token }
}

/**
 * The link's values, read once when the page opens. Afterwards they are removed from the address
 * bar, so the token is not left in the browser history or visible on screen.
 */
export function useLinkParams(fallback: LinkParams): LinkParams {
  const [params] = useState(() => readLinkParams(window.location.hash, fallback))

  useEffect(() => {
    if (window.location.hash || window.location.search) {
      window.history.replaceState(window.history.state, '', window.location.pathname)
    }
  }, [])

  return params
}
