import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { criterionDirection, criterionLabel, formatScore } from '../model/assignmentLabels.ts'
import type { CriterionInfo, RankedCandidate } from '../model/types.ts'
import CandidateRankingRow from './CandidateRankingRow.tsx'

interface CandidateRankingTableProps {
  criteria: CriterionInfo[]
  ranking: RankedCandidate[]
}

function CandidateRankingTable({ criteria, ranking }: CandidateRankingTableProps) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Miejsce</TableCell>
            <TableCell>Kierowca</TableCell>
            {criteria.map((criterion) => {
              const label = criterionLabel(criterion.name)
              return (
                <TableCell key={criterion.name} sx={{ whiteSpace: 'normal', minWidth: 130 }}>
                  {label.code} {label.label}
                  <Typography variant="caption" component="div" color="text.secondary">
                    waga {formatScore(criterion.weight)} · {criterionDirection(criterion.higherIsBetter)}
                  </Typography>
                </TableCell>
              )
            })}
            <TableCell>Wynik</TableCell>
            <TableCell aria-label="Szczegóły" />
          </TableRow>
        </TableHead>
        <TableBody>
          {ranking.length === 0 && (
            <TableRow>
              <TableCell colSpan={criteria.length + 4} align="center">
                Brak kandydatów, którzy przeszli filtry.
              </TableCell>
            </TableRow>
          )}
          {ranking.map((candidate) => (
            <CandidateRankingRow key={candidate.driverId} criteria={criteria} candidate={candidate} />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default CandidateRankingTable
