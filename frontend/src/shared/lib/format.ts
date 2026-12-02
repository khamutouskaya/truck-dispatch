export function formatMinutes(totalMin: number): string {
  const hours = Math.floor(totalMin / 60)
  const minutes = totalMin % 60
  if (hours === 0) {
    return `${minutes} min`
  }
  return `${hours} h ${String(minutes).padStart(2, '0')} min`
}

const dateTimeFormat = new Intl.DateTimeFormat('pl-PL', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDateTime(isoDateTime: string): string {
  return dateTimeFormat.format(new Date(isoDateTime))
}

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-')
  return `${day}.${month}.${year}`
}

const numberFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 })

export function formatQuantity(value: number, unit: string): string {
  return `${numberFormat.format(value)} ${unit}`
}

export function formatCoordinates(lat: number, lon: number): string {
  return `${lat.toFixed(4)}, ${lon.toFixed(4)}`
}

export function formatDecimal(value: number, digits: number): string {
  return new Intl.NumberFormat('pl-PL', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

export function formatPercent(fraction: number): string {
  return new Intl.NumberFormat('pl-PL', { style: 'percent', maximumFractionDigits: 0 }).format(
    fraction,
  )
}
