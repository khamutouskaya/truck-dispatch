import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import { criterionDirection, criterionLabel, formatScore } from '../model/assignmentLabels.ts'
import type { CriterionInfo, RankedCandidate } from '../model/types.ts'

interface ScoreBreakdownTableProps {
  criteria: CriterionInfo[]
  candidate: RankedCandidate
}

function ScoreBreakdownTable({ criteria, candidate }: ScoreBreakdownTableProps) {
  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Kryterium</TableCell>
          <TableCell>Kierunek</TableCell>
          <TableCell>Wartość</TableCell>
          <TableCell>Znormalizowana</TableCell>
          <TableCell>Waga</TableCell>
          <TableCell>Wkład w wynik</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {criteria.map((criterion) => {
          const label = criterionLabel(criterion.name)
          const value = candidate.values[criterion.name]
          return (
            <TableRow key={criterion.name}>
              <TableCell>
                {label.code} {label.label}
              </TableCell>
              <TableCell>{criterionDirection(criterion.higherIsBetter)}</TableCell>
              <TableCell>{value === undefined ? '—' : label.format(value.raw)}</TableCell>
              <TableCell>{value === undefined ? '—' : formatScore(value.normalized)}</TableCell>
              <TableCell>{formatScore(criterion.weight)}</TableCell>
              <TableCell>{value === undefined ? '—' : formatScore(value.weighted)}</TableCell>
            </TableRow>
          )
        })}
        <TableRow>
          <TableCell colSpan={5} sx={{ fontWeight: 600 }}>
            Wynik (suma wkładów)
          </TableCell>
          <TableCell sx={{ fontWeight: 600 }}>{formatScore(candidate.score)}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

export default ScoreBreakdownTable
