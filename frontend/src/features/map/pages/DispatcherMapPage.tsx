import { useState } from 'react'
import { useSearchParams } from 'react-router'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { MAP_ORDER_PARAM } from '@/shared/config/paths.ts'
import { useApi } from '@/shared/hooks/useApi.ts'
import { useAutoReload } from '@/shared/hooks/useAutoReload.ts'
import { layout } from '@/shared/styles/tokens.ts'
import { getDrivers, getOrders, getRoadEdges, getRoadNodes, getVehicles } from '../api/mapApi.ts'
import DriverPlacementPanel from '../components/DriverPlacementPanel.tsx'
import DriversLayer from '../components/DriversLayer.tsx'
import LayerToggles, { type VisibleLayers } from '../components/LayerToggles.tsx'
import MapClickPicker from '../components/MapClickPicker.tsx'
import MapLegend from '../components/MapLegend.tsx'
import MapSidePanel from '../components/MapSidePanel.tsx'
import PendingPointLayer from '../components/PendingPointLayer.tsx'
import PlannedRouteLayer from '../components/PlannedRouteLayer.tsx'
import RoadEdgesLayer from '../components/RoadEdgesLayer.tsx'
import RoadMap from '../components/RoadMap.tsx'
import RoadNodesLayer from '../components/RoadNodesLayer.tsx'
import RouteLayer from '../components/RouteLayer.tsx'
import RoutePanel from '../components/RoutePanel.tsx'
import TrackLayer from '../components/TrackLayer.tsx'
import TrackPanel from '../components/TrackPanel.tsx'
import { useOrderPlannedRoute } from '../hooks/useOrderPlannedRoute.ts'
import { useOrderTrack } from '../hooks/useOrderTrack.ts'
import { emptyPlacement, roundPoint, type Placement } from '../model/driverPlacement.ts'
import { driverPositions } from '../model/driverPositions.ts'
import type { RouteResponse } from '../model/types.ts'

const REFRESH_MS = 10_000

function DispatcherMapPage() {
  const nodes = useApi(getRoadNodes)
  const edges = useApi(getRoadEdges)
  const drivers = useApi(getDrivers)
  const vehicles = useApi(getVehicles)
  const orders = useApi(getOrders)
  useAutoReload(drivers.reload, REFRESH_MS)
  useAutoReload(orders.reload, REFRESH_MS)

  const [layers, setLayers] = useState<VisibleLayers>({ roads: true, nodes: true, drivers: true })
  const [routes, setRoutes] = useState<RouteResponse[] | null>(null)
  const [placement, setPlacement] = useState<Placement>(emptyPlacement)

  const [searchParams, setSearchParams] = useSearchParams()
  const orderParam = searchParams.get(MAP_ORDER_PARAM)
  const trackOrderId = orderParam === null ? null : Number(orderParam)
  const { track, error: trackError } = useOrderTrack(trackOrderId)
  const { plannedRoute } = useOrderPlannedRoute(trackOrderId)
  const highlightedDriverId = track?.driverId ?? null

  function handleTrackOrderChange(orderId: number | null) {
    setSearchParams(orderId === null ? {} : { [MAP_ORDER_PARAM]: String(orderId) })
  }

  const route = routes?.find((r) => r.algorithm === 'ASTAR') ?? null
  const picking = placement.driverId !== null
  const errors = [nodes, edges, drivers, vehicles, orders].filter((state) => state.error !== null)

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
          below={
            <SectionCard title="Legenda">
              <MapLegend showDrivers showLines />
            </SectionCard>
          }
          map={
            <RoadMap>
              {layers.roads && (
                <RoadEdgesLayer
                  edges={edges.data}
                  dimmed={route !== null || track !== null || plannedRoute !== null}
                  clickable={!picking}
                />
              )}
              {layers.nodes && <RoadNodesLayer nodes={nodes.data} />}
              {plannedRoute !== null && <PlannedRouteLayer route={plannedRoute} />}
              {track !== null && <TrackLayer track={track} />}
              {route !== null && <RouteLayer route={route} />}
              {layers.drivers && drivers.data !== null && (
                <DriversLayer
                  positions={driverPositions(drivers.data, vehicles.data ?? [])}
                  highlightedDriverId={highlightedDriverId}
                />
              )}
              {placement.point !== null && <PendingPointLayer point={placement.point} />}
              <MapClickPicker
                active={picking}
                onPick={(point) => setPlacement({ ...placement, point: roundPoint(point) })}
              />
            </RoadMap>
          }
        >
          <SectionCard title="Warstwy">
            <LayerToggles layers={layers} onChange={setLayers} />
          </SectionCard>
          <SectionCard title="Ślad GPS zlecenia">
            <TrackPanel
              orders={orders.data ?? []}
              orderId={trackOrderId}
              onOrderIdChange={handleTrackOrderChange}
              track={track}
              error={trackError}
            />
          </SectionCard>
          <SectionCard title="Położenie kierowcy">
            <DriverPlacementPanel
              drivers={drivers.data ?? []}
              placement={placement}
              onPlacementChange={setPlacement}
              onSaved={drivers.reload}
            />
          </SectionCard>
          <SectionCard title="Wyznacz trasę">
            <RoutePanel
              nodes={nodes.data}
              vehicles={vehicles.data ?? []}
              routes={routes}
              onRoutesChange={setRoutes}
            />
          </SectionCard>
        </MapSidePanel>
      )}
    </Stack>
  )
}

export default DispatcherMapPage
