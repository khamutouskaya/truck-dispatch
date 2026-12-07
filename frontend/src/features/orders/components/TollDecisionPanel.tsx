import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import DetailList from '@/shared/components/DetailList.tsx'
import { space } from '@/shared/styles/tokens.ts'
import { describeDifference, describeVariant } from '../model/tollComparison.ts'
import type { TollComparison } from '../model/types.ts'

interface TollDecisionPanelProps {
  comparison: TollComparison
}

function TollDecisionPanel({ comparison }: TollDecisionPanelProps) {
  const difference = describeDifference(comparison)
  return (
    <Stack spacing={`${space.lg}px`}>
      <Typography variant="body2">
        Odcinek załadunek → rozładunek dla typowej ciężarówki (4,0 m, 14 t + ładunek). Wybór dotyczy też dojazdu
        kierowcy do załadunku.
      </Typography>
      <DetailList
        items={[
          {
            label: 'Bez dróg płatnych',
            value: comparison.withoutTolls === null ? 'brak trasy' : describeVariant(comparison.withoutTolls),
          },
          {
            label: 'Z drogami płatnymi',
            value: comparison.withTolls === null ? 'brak trasy' : describeVariant(comparison.withTolls),
          },
        ]}
      />
      {difference !== null && <Alert severity="info">{difference}</Alert>}
      {comparison.withoutTolls === null && (
        <Alert severity="warning">
          Nie ma trasy bez dróg płatnych — zlecenie można utworzyć tylko z drogami płatnymi.
        </Alert>
      )}
    </Stack>
  )
}

export default TollDecisionPanel
