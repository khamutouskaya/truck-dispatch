import { weightKeys } from './weightLabels.ts'
import type { WeightKey, Weights } from './types.ts'

export type WeightsFormValues = Record<WeightKey, number>

export const SLIDER_STEP = 5
export const TOTAL = 100

export function weightsToForm(weights: Weights): WeightsFormValues {
  const values = {} as WeightsFormValues
  for (const key of weightKeys) {
    values[key] = Math.round(weights[key] * TOTAL)
  }
  return values
}

export function formToWeights(values: WeightsFormValues): Weights {
  const weights = {} as Weights
  for (const key of weightKeys) {
    weights[key] = values[key] / TOTAL
  }
  return weights
}

export function weightsSum(values: WeightsFormValues): number {
  return weightKeys.reduce((sum, key) => sum + values[key], 0)
}

export function sameValues(a: WeightsFormValues, b: WeightsFormValues): boolean {
  return weightKeys.every((key) => a[key] === b[key])
}

export function sumHint(sum: number): string | null {
  if (sum === TOTAL) {
    return null
  }
  const difference = Math.abs(TOTAL - sum) / TOTAL
  const text = difference.toFixed(2).replace('.', ',')
  return sum < TOTAL ? `brakuje ${text}` : `o ${text} za dużo`
}
