function pad(value) {
  return String(value).padStart(2, '0')
}

function formatAmount(amount) {
  return Number(amount || 0).toFixed(2)
}

function formatCurrency(amount) {
  const fixed = formatAmount(amount)
  const parts = fixed.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `¥ ${parts.join('.')}`
}

function formatDate(input) {
  const date = input instanceof Date ? input : new Date(input)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function formatMonth(input) {
  const date = input instanceof Date ? input : new Date(input)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

function formatMonthLabel(input) {
  const date = input instanceof Date ? input : new Date(input)
  return `${date.getFullYear()}年${date.getMonth() + 1}月`
}

function getNaturalMonthRange(input) {
  const date = input instanceof Date ? input : new Date(input)
  const start = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0)
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
  return {
    startDate: formatDate(start),
    endDate: formatDate(end)
  }
}

function getDateRangeByPreset(preset, customStart, customEnd) {
  const now = new Date()
  if (preset === 'custom' && customStart && customEnd) {
    return { startDate: customStart, endDate: customEnd }
  }
  if (preset === 'yesterday') {
    const target = new Date(now)
    target.setDate(target.getDate() - 1)
    const value = formatDate(target)
    return { startDate: value, endDate: value }
  }
  if (preset === 'week') {
    const start = new Date(now)
    const day = start.getDay() || 7
    start.setDate(start.getDate() - day + 1)
    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    return { startDate: formatDate(start), endDate: formatDate(end) }
  }
  if (preset === 'month') {
    return getNaturalMonthRange(now)
  }
  const today = formatDate(now)
  return { startDate: today, endDate: today }
}

function isAfterDate(startDate, endDate) {
  if (!startDate || !endDate) {
    return false
  }
  return startDate > endDate
}

module.exports = {
  formatAmount,
  formatCurrency,
  formatDate,
  formatMonth,
  formatMonthLabel,
  getNaturalMonthRange,
  getDateRangeByPreset,
  isAfterDate
}
