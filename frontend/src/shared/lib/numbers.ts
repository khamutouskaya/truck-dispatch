export function parsePositiveNumber(value: string): number | null {
  const text = value.trim()
  if (!/^\d+([.,]\d+)?$/.test(text)) {
    return null
  }
  const number = Number(text.replace(',', '.'))
  return number > 0 ? number : null
}

export function parsePositiveInteger(value: string): number | null {
  const number = parsePositiveNumber(value)
  return number !== null && Number.isInteger(number) ? number : null
}

export function parseNonNegativeInteger(value: string): number | null {
  const text = value.trim()
  return /^\d+$/.test(text) ? Number(text) : null
}

export function toFormNumber(value: number): string {
  return String(value).replace('.', ',')
}
