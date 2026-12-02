import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import { matchesSearch } from '../lib/searchText.ts'

export interface SearchSelectOption {
  id: number
  name: string
}

interface SearchSelectProps {
  label: string
  options: SearchSelectOption[]
  value: string
  onChange: (id: string) => void
  placeholder?: string
  noOptionsText?: string
  required?: boolean
  error?: boolean
  helperText?: string
  disabled?: boolean
  autoFocus?: boolean
}

function SearchSelect({
  label,
  options,
  value,
  onChange,
  placeholder,
  noOptionsText = 'Brak wyników',
  required = false,
  error = false,
  helperText,
  disabled = false,
  autoFocus = false,
}: SearchSelectProps) {
  const selected = options.find((option) => String(option.id) === value) ?? null

  return (
    <Autocomplete
      options={options}
      value={selected}
      onChange={(_, option) => onChange(option === null ? '' : String(option.id))}
      getOptionLabel={(option) => option.name}
      isOptionEqualToValue={(option, current) => option.id === current.id}
      filterOptions={(all, state) => all.filter((option) => matchesSearch(option.name, state.inputValue))}
      noOptionsText={noOptionsText}
      disabled={disabled}
      autoHighlight
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          required={required}
          autoFocus={autoFocus}
          error={error}
          helperText={helperText}
          placeholder={placeholder}
        />
      )}
    />
  )
}

export default SearchSelect
