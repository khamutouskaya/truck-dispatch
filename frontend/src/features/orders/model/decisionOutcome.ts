import { formatDateTime } from '@/shared/lib/format.ts'
import { formatScore } from './assignmentLabels.ts'
import type { AssignmentDecision } from './types.ts'

export interface DecisionOutcome {
  severity: 'success' | 'warning' | 'info'
  message: string
}

export function decisionOutcome(decision: AssignmentDecision | null): DecisionOutcome {
  if (decision === null) {
    return { severity: 'info', message: 'Algorytm przydziału nie był jeszcze uruchamiany dla tego zlecenia.' }
  }
  const when = `Obliczono ${formatDateTime(decision.evaluatedAt)}.`
  const counts = `Ocenionych kandydatów: ${decision.ranking.length}, odrzuconych: ${decision.rejected.length}.`
  const winner = decision.ranking.find((candidate) => candidate.assigned)
  if (winner === undefined) {
    return {
      severity: 'warning',
      message: `Żaden kierowca nie spełnił warunków — zlecenie czeka na przydział. ${counts} ${when}`,
    }
  }
  return {
    severity: 'success',
    message:
      `Algorytm wybrał: ${winner.driverName} (${winner.vehicleRegistration}), ` +
      `wynik ${formatScore(winner.score)}. ${counts} ${when}`,
  }
}
