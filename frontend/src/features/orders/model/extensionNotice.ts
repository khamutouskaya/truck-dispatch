import type { AssignmentDecision } from './types.ts'

export function extensionNotice(decision: AssignmentDecision | null): string | null {
  const winner = decision?.ranking.find((candidate) => candidate.assigned)
  if (winner === undefined || !winner.trip.extensionCount) {
    return null
  }
  return (
    `Kierowca ${winner.driverName} będzie musiał jechać 10 h w ciągu dnia — wykorzysta przedłużenie dnia ` +
    '(dozwolone najwyżej 2 razy w tygodniu, rozporządzenie 561/2006, art. 6 ust. 1).'
  )
}
