import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'

export interface VisibleLayers {
  roads: boolean
  nodes: boolean
  drivers: boolean
}

interface LayerTogglesProps {
  layers: VisibleLayers
  onChange: (layers: VisibleLayers) => void
}

const layerLabels: Record<keyof VisibleLayers, string> = {
  roads: 'Drogi',
  nodes: 'Miasta i węzły',
  drivers: 'Kierowcy',
}

function LayerToggles({ layers, onChange }: LayerTogglesProps) {
  return (
    <FormGroup>
      {(Object.keys(layerLabels) as (keyof VisibleLayers)[]).map((key) => (
        <FormControlLabel
          key={key}
          label={layerLabels[key]}
          control={
            <Checkbox checked={layers[key]} onChange={(e) => onChange({ ...layers, [key]: e.target.checked })} />
          }
        />
      ))}
    </FormGroup>
  )
}

export default LayerToggles
