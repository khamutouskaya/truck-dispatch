import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { useApi } from '@/shared/hooks/useApi.ts'
import { useAutoReload } from '@/shared/hooks/useAutoReload.ts'
import { layout } from '@/shared/styles/tokens.ts'
import { getMyProfile, getRoadEdges, getRoadNodes } from '../api/mapApi.ts'
import MapLegend from '../components/MapLegend.tsx'
import MapSidePanel from '../components/MapSidePanel.tsx'
import MyPositionLayer from '../components/MyPositionLayer.tsx'
import RoadEdgesLayer from '../components/RoadEdgesLayer.tsx'
import RoadMap from '../components/RoadMap.tsx'
import RoadNodesLayer from '../components/RoadNodesLayer.tsx'

const POSITION_REFRESH_MS = 10_000

function DriverMapPage() {
  const nodes = useApi(getRoadNodes)
  const edges = useApi(getRoadEdges)
  const profile = useApi(getMyProfile)
  useAutoReload(profile.reload, POSITION_REFRESH_MS)

  const me = profile.data?.driver
  const errors = [nodes, edges, profile].filter((state) => state.error !== null)

  return (
    <Stack spacing={`${layout.blockGapPx}px`}>
      <PageHeader title="Mapa" />
      {errors.map((state, index) => (
        <ErrorAlert key={index} error={state.error} onRetry={state.reload} />
      ))}
      {nodes.data === null || edges.data === null ? (
        nodes.loading || edges.loading ? <LoadingState /> : null
      ) : (
        <MapSidePanel
          map={
            <RoadMap>
              <RoadEdgesLayer edges={edges.data} dimmed={false} clickable />
              <RoadNodesLayer nodes={nodes.data} />
              {me?.currentLat != null && me.currentLon != null && (
                <MyPositionLayer position={[me.currentLat, me.currentLon]} />
              )}
            </RoadMap>
          }
          below={
            <SectionCard plain title="Legenda">
              <MapLegend showDrivers={false} showLines={false} />
            </SectionCard>
          }
        />
      )}
    </Stack>
  )
}

export default DriverMapPage
