export type OrderStatus = 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'

export type VehicleType = 'TILT' | 'REFRIGERATOR' | 'TANKER' | 'FLATBED' | 'CONTAINER'

export type RouteMode = 'FASTEST' | 'SHORTEST'

export interface RouteVariant {
  distanceKm: number
  timeMin: number
  tollDistanceKm: number
  nodeNames: string[]
}

export interface TollComparison {
  routeMode: RouteMode
  withTolls: RouteVariant | null
  withoutTolls: RouteVariant | null
  extraDistanceKm: number | null
  extraTimeMin: number | null
  extraDistancePct: number | null
}

export interface TollComparisonQuery {
  loadingNodeId: number
  unloadingNodeId: number
  cargoWeightKg: number
  routeMode: RouteMode
}

export interface TransportOrder {
  id: number
  loadingNodeId: number
  loadingNodeName: string
  unloadingNodeId: number
  unloadingNodeName: string
  cargoWeightKg: number
  cargoVolumeM3: number
  requiredVehicleType: VehicleType
  loadingDeadline: string
  deliveryDeadline: string
  estimatedLoadingMin: number | null
  estimatedUnloadingMin: number | null
  routeMode: RouteMode
  avoidTolls: boolean
  status: OrderStatus
  assignedDriverId: number | null
  assignedDriverName: string | null
  assignedVehicleRegistration: string | null
  createdAt: string
}

export interface TransportOrderRequest {
  loadingNodeId: number
  unloadingNodeId: number
  cargoWeightKg: number
  cargoVolumeM3: number
  requiredVehicleType: VehicleType
  loadingDeadline: string
  deliveryDeadline: string
  estimatedLoadingMin: number | null
  estimatedUnloadingMin: number | null
  routeMode: RouteMode
  avoidTolls: boolean
}

export interface RoadNode {
  id: number
  name: string
  defaultHandlingMin: number
}

export type RejectionReason =
  | 'NO_VEHICLE'
  | 'NO_LOCATION'
  | 'TYPE'
  | 'CAPACITY'
  | 'TOO_FAR'
  | 'NO_ROUTE'
  | 'LATE_LOADING'
  | 'LATE_DELIVERY'
  | 'WEEKLY_LIMIT'
  | 'FORTNIGHT_LIMIT'

export interface CriterionInfo {
  name: string
  weight: number
  higherIsBetter: boolean
}

export interface CriterionValue {
  raw: number
  normalized: number
  weighted: number
}

export interface TripSummary {
  distanceToLoadingKm: number
  firstMileKm: number
  loadedDistanceKm: number
  emptyDrivingMin: number
  loadedDrivingMin: number
  arrivalAtLoading: string
  finish: string
  breakCount: number
  restCount: number
  extensionCount?: number
  remainingDrivingTodayMin: number
}

export interface RankedCandidate {
  rank: number
  driverId: number
  driverName: string
  vehicleRegistration: string
  score: number
  assigned: boolean
  values: Record<string, CriterionValue>
  trip: TripSummary
}

export interface RejectedDriver {
  driverId: number
  driverName: string
  vehicleRegistration: string | null
  reason: RejectionReason
  reasons: RejectionReason[]
}

export interface AssignmentDecision {
  orderId: number
  evaluatedAt: string
  assignedDriverId: number | null
  criteria: CriterionInfo[]
  ranking: RankedCandidate[]
  rejected: RejectedDriver[]
}

export type RoadType = 'MOTORWAY' | 'EXPRESSWAY' | 'NATIONAL' | 'REGIONAL' | 'LOCAL'
export type RouteLeg = 'EMPTY' | 'LOADED'

export interface OrderRouteEdge {
  seq: number
  leg: RouteLeg
  edgeId: number
  fromNodeName: string
  toNodeName: string
  roadType: RoadType
  distanceKm: number
  plannedTimeMin: number
  baseTimeMin: number
  plannedDelayFactor: number
  actualTimeMin: number | null
  delayFactorBefore: number | null
  delayFactorAfter: number | null
  geometryLatLon: [number, number][]
}

export interface OrderExecution {
  startedAt: string
  finishedAt: string
  durationMin: number
  actualDistanceKm: number
  breakCount: number
  restCount: number
}

export interface OrderRoute {
  orderId: number
  status: OrderStatus
  edges: OrderRouteEdge[]
  execution: OrderExecution | null
}
