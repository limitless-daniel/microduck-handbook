export function formatCNY(value, { decimals = 2 } = {}) {
  const number = Number(value)
  if (!Number.isFinite(number)) return '—'
  const fixed = number.toFixed(decimals)
  const [whole, fraction] = fixed.split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return fraction ? `¥${grouped}.${fraction}` : `¥${grouped}`
}

export function formatInt(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return '—'
  return Math.round(number).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
