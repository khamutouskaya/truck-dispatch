import { useState } from 'react'
import KeyboardArrowDownOutlinedIcon from '@mui/icons-material/KeyboardArrowDownOutlined'
import KeyboardArrowUpOutlinedIcon from '@mui/icons-material/KeyboardArrowUpOutlined'
import Collapse from '@mui/material/Collapse'
import Stack from '@mui/material/Stack'
import TableCell from '@mui/material/TableCell'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import ActionIconButton from '@/shared/components/ActionIconButton.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import StatusText from '@/shared/components/StatusText.tsx'
import { colors, space } from '@/shared/styles/tokens.ts'
import { criterionLabel, formatScore } from '../model/assignmentLabels.ts'
import type { CriterionInfo, RankedCandidate } from '../model/types.ts'
import CandidateTripDetails from './CandidateTripDetails.tsx'
import ScoreBreakdownTable from './ScoreBreakdownTable.tsx'

interface CandidateRankingRowProps {
  criteria: CriterionInfo[]
  candidate: RankedCandidate
}

const numeric = { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const

function CandidateRankingRow({ criteria, candidate }: CandidateRankingRowProps) {
  const [open, setOpen] = useState(false)
  const columnCount = criteria.length + 4

  return (
    <>
      <TableRow sx={candidate.assigned ? { backgroundColor: colors.surfacePanel } : undefined}>
        <TableCell sx={numeric}>{candidate.rank}</TableCell>
        <TableCell>
          <Typography variant="inherit" component="div">
            {candidate.driverName}
          </Typography>
          <Typography variant="body2" component="div" color="text.secondary">
            {candidate.vehicleRegistration}
          </Typography>
          {candidate.assigned && <StatusText tone="positive">przydzielony</StatusText>}
        </TableCell>
        {criteria.map((criterion) => {
          const value = candidate.values[criterion.name]
          return (
            <TableCell key={criterion.name} sx={numeric}>
              {value === undefined ? (
                '—'
              ) : (
                <>
                  <Typography variant="inherit" component="div">
                    {criterionLabel(criterion.name).format(value.raw)}
                  </Typography>
                  <Typography variant="body2" component="div" color="text.secondary">
                    {formatScore(value.normalized)}
                  </Typography>
                </>
              )}
            </TableCell>
          )
        })}
        <TableCell sx={{ ...numeric, fontWeight: 600 }}>{formatScore(candidate.score)}</TableCell>
        <TableCell>
          <ActionIconButton
            label={open ? 'Zwiń szczegóły' : 'Pokaż szczegóły'}
            icon={open ? <KeyboardArrowUpOutlinedIcon /> : <KeyboardArrowDownOutlinedIcon />}
            onClick={() => setOpen(!open)}
          />
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={columnCount} sx={{ p: 0, ...(open ? {} : { borderBottom: 0 }) }}>
          <Collapse in={open} unmountOnExit>
            <Stack spacing={`${space.xl}px`} sx={{ p: `${space.xl}px`, backgroundColor: colors.surfacePanel }}>
              <SectionCard title="Rozbicie wyniku">
                <ScoreBreakdownTable criteria={criteria} candidate={candidate} />
              </SectionCard>
              <SectionCard title="Przebieg zlecenia (symulacja czasu pracy)">
                <CandidateTripDetails trip={candidate.trip} />
              </SectionCard>
            </Stack>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  )
}

export default CandidateRankingRow
