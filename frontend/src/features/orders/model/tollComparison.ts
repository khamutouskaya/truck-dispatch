import { formatDecimal, formatMinutes } from '@/shared/lib/format.ts'
import type { RouteVariant, TollComparison } from './types.ts'

export type TollDecision = 'none' | 'choose' | 'tollsOnly'

export function tollDecision(comparison: TollComparison): TollDecision {
  if (comparison.withTolls !== null && comparison.withTolls.tollDistanceKm === 0) {
    return 'none'
  }
  return comparison.withoutTolls === null ? 'tollsOnly' : 'choose'
}

export function describeVariant(variant: RouteVariant): string {
  const tolls = variant.tollDistanceKm > 0 ? `, w tym ${formatDecimal(variant.tollDistanceKm, 0)} km płatnych` : ''
  return (
    `${formatDecimal(variant.distanceKm, 0)} km, ${formatMinutes(Math.round(variant.timeMin))}${tolls} ` +
    `(${variant.nodeNames.join(' → ')})`
  )
}

export function describeDifference(comparison: TollComparison): string | null {
  if (comparison.extraDistanceKm === null || comparison.extraTimeMin === null || comparison.extraDistancePct === null) {
    return null
  }
  return (
    `Trasa bez opłat jest dłuższa o ${formatDecimal(comparison.extraDistanceKm, 0)} km ` +
    `(+${formatDecimal(comparison.extraDistancePct, 0)}%) i o ${formatMinutes(Math.round(comparison.extraTimeMin))}.`
  )
}
