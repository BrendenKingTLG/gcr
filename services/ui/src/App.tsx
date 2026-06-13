/**
 * Root application component.
 *
 * Mounts the full-screen split layout: a fixed-width agent chat sidebar on
 * the left and the map canvas filling the remaining space on the right.
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppLayout } from './components/layout/AppLayout'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Avoid refetching map/geospatial data every time the user focuses the
      // browser tab — these datasets change infrequently.
      staleTime: 5 * 60 * 1000,
    },
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppLayout />
    </QueryClientProvider>
  )
}
