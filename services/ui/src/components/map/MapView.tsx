/**
 * Full-screen MapLibre map canvas.
 *
 * Uses react-map-gl with MapLibre GL as the underlying renderer (no Mapbox
 * token required). Map style and initial viewport are intentionally kept as
 * props-ready constants here so they can be promoted to component props or
 * driven by agent responses later.
 */

import { Map } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'

/** OpenFreeMap "Bright" style — free, no token required. */
const DEFAULT_MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/bright'

const INITIAL_VIEW_STATE = {
  longitude: -98.5795,
  latitude: 39.8283,
  zoom: 3.5,
}

export function MapView() {
  return (
    <Map
      initialViewState={INITIAL_VIEW_STATE}
      style={{ width: '100%', height: '100%' }}
      mapStyle={DEFAULT_MAP_STYLE_URL}
    />
  )
}
