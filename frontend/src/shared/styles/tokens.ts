export const colors = {
  primary: '#303426',
  secondary: '#74775A',
  accent: '#B6B596',
  onPrimary: '#FFFFFF',
  navInactive: '#D0D1C5',
  heading: '#303426',
  text: '#34372C',
  textSecondary: '#6E7066',
  placeholder: '#A0A39A',
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  surfacePanel: '#FAFAF8',
  tableHead: '#F1F2EC',
  tableHover: '#F8F9F5',
  border: '#E9EAE4',
  borderInput: '#D8DBD3',
  danger: '#C45145',
  dangerSoft: '#FCEDEA',
  error: '#A3271F',
} as const

export const statusTones = {
  info: { bg: '#E7EEF7', text: '#2F5F9E' },
  positive: { bg: '#E6F2E9', text: '#267346' },
  progress: { bg: '#F6EEDC', text: '#8A5A00' },
  neutral: { bg: '#ECEDE8', text: '#666D61' },
  negative: { bg: '#F5E9E7', text: '#A15B50' },
} as const

export type StatusTone = keyof typeof statusTones

export const shadows = {
  base: '0 2px 6px rgba(48, 52, 38, 0.06)',
  hover: '0 3px 10px rgba(48, 52, 38, 0.09)',
  focusRing: '0 0 0 3px rgba(116, 119, 90, 0.18)',
} as const

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const

export const radius = { sm: 4, input: 8, card: 12, container: 16, pill: 30 } as const

export const transitions = {
  fast: 'all 0.18s ease',
  normal: 'all 0.2s ease',
} as const

export const layout = {
  headerHeightPx: 72,
  pagePaddingPx: space.xxl,
  blockGapPx: 28,
  navGapPx: 72,
  brandGapPx: 48,
  filterGapPx: 20,
  filterLabelGapPx: space.lg,
} as const

function toKebabCase(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
}

export function cssVariables(): Record<string, string> {
  const variables: Record<string, string> = {}
  for (const [name, value] of Object.entries(colors)) {
    variables[`--color-${toKebabCase(name)}`] = value
  }
  for (const [name, tone] of Object.entries(statusTones)) {
    variables[`--status-${toKebabCase(name)}-bg`] = tone.bg
    variables[`--status-${toKebabCase(name)}-text`] = tone.text
  }
  for (const [name, value] of Object.entries(shadows)) {
    variables[`--shadow-${toKebabCase(name)}`] = value
  }
  for (const [name, value] of Object.entries(radius)) {
    variables[`--radius-${toKebabCase(name)}`] = `${value}px`
  }
  for (const [name, value] of Object.entries(space)) {
    variables[`--space-${name}`] = `${value}px`
  }
  return variables
}
