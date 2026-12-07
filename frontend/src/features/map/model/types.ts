export type RoadType = 'MOTORWAY' | 'EXPRESSWAY' | 'NATIONAL' | 'REGIONAL' | 'LOCAL'
export type Terrain = 'FLAT' | 'HILLY' | 'MOUNTAIN'
export type RouteAlgorithm = 'DIJKSTRA' | 'ASTAR'

export type RouteMode = 'FASTEST' | 'SHORTEST'
export type DriverStatus = 'AVAILABLE' | 'ON_ROUTE' | 'RESTING' | 'OFF_DUTY'
export type OrderStatus = 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'

export type LatLon = [number, number]

export interface RoadNode {
  id: number
  name: string
  lat: number
  lon: number
}

export interface RoadEdge {
  id: number
  fromNodeId: number
  fromNodeName: string
  toNodeId: number
  toNodeName: string
  distanceKm: number
  roadType: RoadType
  terrain: Terrain
  maxWeightT: number | null
  maxHeightM: number | null
  ascentM: number
  descentM: number
  toll: boolean
  baseTimeEmptyMin: number
  baseTimeLoadedMin: number
  delayFactor: number
  geometryLatLon: LatLon[]
}

export interface RouteResponse {
  algorithm: RouteAlgorithm
  mode: RouteMode
  avoidTolls: boolean
  vehicleId: number
  loaded: boolean
  totalTimeMin: number
  totalDistanceKm: number
  tollDistanceKm: number
  settledNodeCount: number
  nodes: { id: number; name: string; lat: number; lon: number }[]
  geometryLatLon: LatLon[]
}

export interface RouteQuery {
  fromNodeId: number
  toNodeId: number
  vehicleId: number
  loaded: boolean
  mode: RouteMode
  avoidTolls: boolean
}

export interface TrackPoint {
  lat: number
  lon: number
  recordedAt: string
}

export interface OrderTrack {
  orderId: number
  status: OrderStatus
  driverId: number | null
  points: TrackPoint[]
}

export interface MapDriver {
  id: number
  firstName: string
  lastName: string
  status: DriverStatus
  currentLat: number | null
  currentLon: number | null
  locationUpdatedAt: string | null
}

export interface MapVehicle {
  id: number
  registrationNumber: string
  driverId: number | null
}

export interface MapOrder {
  id: number
  loadingNodeName: string
  unloadingNodeName: string
  status: OrderStatus
  assignedDriverName: string | null
}

export interface MyProfile {
  driver: MapDriver
}

export interface PlannedRouteEdge {
  seq: number
  geometryLatLon: LatLon[]
}

export interface OrderPlannedRoute {
  orderId: number
  status: OrderStatus
  edges: PlannedRouteEdge[]
}

export interface RoadClosure {
  id: number
  edgeId: number
  fromNodeId: number
  fromNodeName: string
  toNodeId: number
  toNodeName: string
  startAt: string
  endAt: string
  reason: string | null
  active: boolean
  createdAt: string
}

export interface RoadClosureRequest {
  edgeId: number
  startAt: string
  endAt: string
  reason: string | null
}

export interface AffectedOrder {
  id: number
  loadingNodeName: string
  unloadingNodeName: string
  driverName: string | null
}

export interface RoadClosureCreated {
  closure: RoadClosure
  affectedOrders: AffectedOrder[]
}
