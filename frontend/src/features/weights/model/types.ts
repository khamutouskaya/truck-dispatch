export interface Weights {
  distanceToLoading: number
  timeToLoading: number
  remainingDrivingToday: number
  stopCount: number
  vehicleUtilization: number
}

export type WeightKey = keyof Weights

export interface WeightsResponse {
  current: Weights
  defaults: Weights
  isDefault: boolean
  updatedAt: string | null
}
