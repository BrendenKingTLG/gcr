/**
 * Top-level application layout.
 *
 * Renders a full-viewport two-column layout:
 *   - Left column: fixed-width agent chat sidebar.
 *   - Right column: map canvas that fills all remaining horizontal space.
 */

import { AgentChat } from '../chat/AgentChat'
import { MapView } from '../map/MapView'

const SIDEBAR_WIDTH_PX = 380

export function AppLayout() {
  return (
    <div className="flex h-full w-full overflow-hidden bg-neutral-950">
      <aside
        className="flex h-full shrink-0 flex-col border-r border-neutral-800"
        style={{ width: SIDEBAR_WIDTH_PX }}
      >
        <AgentChat />
      </aside>

      <main className="relative flex-1 overflow-hidden">
        <MapView />
      </main>
    </div>
  )
}
