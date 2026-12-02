import { httpClient } from '@/shared/api/httpClient.ts'
import type { Weights, WeightsResponse } from '../model/types.ts'

const WEIGHTS_URL = '/api/settings/weights'

export async function getWeights(): Promise<WeightsResponse> {
  const response = await httpClient.get<WeightsResponse>(WEIGHTS_URL)
  return response.data
}

export async function saveWeights(weights: Weights): Promise<WeightsResponse> {
  const response = await httpClient.put<WeightsResponse>(WEIGHTS_URL, weights)
  return response.data
}

export async function resetWeights(): Promise<WeightsResponse> {
  const response = await httpClient.post<WeightsResponse>(`${WEIGHTS_URL}/reset`)
  return response.data
}
