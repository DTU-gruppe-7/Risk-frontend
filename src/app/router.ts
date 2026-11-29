import type { QueryClient } from '@tanstack/react-query'
import {
  Outlet,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
} from '@tanstack/react-router'
import { getSession, subscribeSession } from '../api/auth/session'
import { queryClient } from '../api/query/queryClient'
import LoginPage from '../feature/auth/LoginPage'
import { gameQuery } from '../feature/game/queries'
import { mapQuery } from '../feature/map/queries'
import LobbyPage from '../feature/lobby/LobbyPage'

interface RouterContext {
  queryClient: QueryClient
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
})

/** A non-empty string from the URL, or undefined. */
function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined
}

// The login pages show the blurred board behind them. They must still work if the map cannot be
// loaded (e.g. the backend is down), so a failure here is ignored and the page is shown without it.
const prefetchMap = ({ context }: { context: RouterContext }) =>
  context.queryClient.ensureQueryData(mapQuery()).catch(() => undefined)

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'login',
  // Only allow relative paths, so the login page cannot redirect to another site.
  validateSearch: (search: Record<string, unknown>): { redirect?: string; reset?: boolean } => ({
    redirect:
      typeof search.redirect === 'string' &&
      search.redirect.startsWith('/') &&
      !search.redirect.startsWith('//')
        ? search.redirect
        : undefined,
    // Set after a password reset, to show "Dit password er ændret".
    reset: search.reset === true || search.reset === 'true' ? true : undefined,
  }),
  beforeLoad: ({ search }) => {
    if (getSession()) throw redirect({ href: search.redirect ?? '/' })
  },
  loader: prefetchMap,
  component: LoginPage,
})

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'register',
  beforeLoad: () => {
    if (getSession()) throw redirect({ to: '/' })
  },
  loader: prefetchMap,
  component: lazyRouteComponent(() => import('../feature/auth/RegisterPage')),
})

const checkEmailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'check-email',
  validateSearch: (search: Record<string, unknown>): { email?: string } => ({
    email: text(search.email),
  }),
  loader: prefetchMap,
  component: lazyRouteComponent(() => import('../feature/auth/CheckEmailPage')),
})

// The pages the links in the mails open. No redirect when logged in: the link must work anyway,
// e.g. "Skift adgangskode" from the lobby, or a mail opened in a browser where someone is logged in.
// userId and token come in the URL fragment (see auth/linkParams.ts). validateSearch only reads
// links mailed before that change, which carried them in the query string.
const verifyEmailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'verify-email',
  validateSearch: (search: Record<string, unknown>): { userId?: string; token?: string } => ({
    userId: text(search.userId),
    token: text(search.token),
  }),
  loader: prefetchMap,
  component: lazyRouteComponent(() => import('../feature/auth/VerifyEmailPage')),
})

const forgotPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'forgot-password',
  validateSearch: (search: Record<string, unknown>): { email?: string } => ({
    email: text(search.email),
  }),
  loader: prefetchMap,
  component: lazyRouteComponent(() => import('../feature/auth/ForgotPasswordPage')),
})

const resetPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'reset-password',
  validateSearch: (search: Record<string, unknown>): { userId?: string; token?: string } => ({
    userId: text(search.userId),
    token: text(search.token),
  }),
  loader: prefetchMap,
  component: lazyRouteComponent(() => import('../feature/auth/ResetPasswordPage')),
})

// Layout route without a path: every child requires a logged-in user.
const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'authenticated',
  beforeLoad: ({ location }) => {
    if (!getSession()) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
  },
})

const lobbyRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/',
  loader: ({ context }) => context.queryClient.ensureQueryData(mapQuery()),
  component: LobbyPage,
})

const gameRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/games/$gameId',
  // Fetch the game and the map before the page renders. Uses the TanStack cache, so data
  // that is already cached (e.g. preloaded on hover) is not fetched again.
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.ensureQueryData(gameQuery(params.gameId)),
      context.queryClient.ensureQueryData(mapQuery()),
    ]),
  component: lazyRouteComponent(() => import('../feature/game/GamePage')),
  errorComponent: lazyRouteComponent(() => import('../feature/game/GamePage'), 'GameErrorPage'),
})

const routeTree = rootRoute.addChildren([
  loginRoute,
  registerRoute,
  checkEmailRoute,
  verifyEmailRoute,
  forgotPasswordRoute,
  resetPasswordRoute,
  authenticatedRoute.addChildren([lobbyRoute, gameRoute]),
])

export const router = createRouter({
  routeTree,
  context: { queryClient },
  // Start loading a route's data when the user hovers a link to it.
  defaultPreload: 'intent',
  // Let TanStack Query decide what is fresh, instead of the router's own cache.
  defaultPreloadStaleTime: 0,
})

// Re-run the route guards when the user logs in or out, so a logged-out user
// is sent to /login. Token refreshes for the same user are ignored.
let wasLoggedIn = getSession() !== null
subscribeSession((session) => {
  const isLoggedIn = session !== null
  if (isLoggedIn !== wasLoggedIn) {
    wasLoggedIn = isLoggedIn
    void router.invalidate()
  }
})

//Makes Link, useNavigate, useParams etc. type-sage across the whole app
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
