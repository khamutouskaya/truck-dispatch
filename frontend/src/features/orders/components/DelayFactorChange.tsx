import StatusText from '@/shared/components/StatusText.tsx'
import { formatDecimal } from '@/shared/lib/format.ts'
import type { OrderRouteEdge } from '../model/types.ts'

interface DelayFactorChangeProps {
  edge: OrderRouteEdge
}

function DelayFactorChange({ edge }: DelayFactorChangeProps) {
  const before = edge.delayFactorBefore ?? edge.plannedDelayFactor
  if (edge.delayFactorAfter === null) {
    return <>{formatDecimal(before, 2)} → —</>
  }
  const after = edge.delayFactorAfter
  const tone = after > before ? 'negative' : after < before ? 'positive' : 'neutral'
  return (
    <>
      {formatDecimal(before, 2)} → <StatusText tone={tone}>{formatDecimal(after, 2)}</StatusText>
    </>
  )
}

export default DelayFactorChange
