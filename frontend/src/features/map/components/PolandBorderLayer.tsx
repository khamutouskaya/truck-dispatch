import { GeoJSON } from 'react-leaflet'
import type { GeoJsonObject } from 'geojson'
import { colors } from '@/shared/styles/tokens.ts'
import polandBorder from '../data/polandBorder.json'

function PolandBorderLayer() {
  return (
    <GeoJSON
      data={polandBorder as GeoJsonObject}
      interactive={false}
      style={{ color: colors.danger, weight: 1.5, opacity: 0.9, dashArray: '6 4', fill: false }}
    />
  )
}

export default PolandBorderLayer
