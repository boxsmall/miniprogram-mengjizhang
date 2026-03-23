function escapeCSV(value) {
  const stringValue = String(value == null ? '' : value)
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }
  return stringValue
}

function buildCSV(rows) {
  return rows.map((row) => row.map(escapeCSV).join(',')).join('\n')
}

module.exports = {
  buildCSV
}
