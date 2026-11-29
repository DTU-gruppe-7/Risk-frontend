import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { RouterProvider } from '@tanstack/react-router'
import { registerSW } from 'virtual:pwa-register'
import './app/index.css'
import { router } from './app/router.ts'
import { queryClient } from './api/query/queryClient.ts'
import { AuthProvider } from './feature/auth/AuthProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* The router renders after the session is restored, so route gurads see the real login state */}
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
      <ReactQueryDevtools />
    </QueryClientProvider>
  </StrictMode>,
)

// The service worker caches the app shell, so the page starts quickly and can be opened offline.
// When a new deploy is out, the new version takes over, and the page reloads by itself.
// The game's state lives on the server, so a reload loses nothing.
registerSW({ immediate: true })
