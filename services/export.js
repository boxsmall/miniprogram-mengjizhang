const billService = require('./bill')
const { buildCSV } = require('../utils/csv')
const { formatMonth } = require('../utils/format')

function buildCSVContent(options = {}) {
  const range = options.range || 'month'
  let list = []

  if (range === 'all') {
    list = billService.getAll()
  } else if (range === 'custom') {
    list = billService.query({
      type: 'all',
      datePreset: 'custom',
      startDate: options.startDate,
      endDate: options.endDate,
      keyword: ''
    }).list
  } else {
    list = billService.query({
      type: 'all',
      datePreset: 'month',
      keyword: ''
    }).list
  }

  const rows = [['日期', '类型', '分类', '金额', '备注']].concat(
    list.map((item) => [
      item.date,
      item.type === 'expense' ? '支出' : '收入',
      item.categoryNameSnapshot,
      item.amount,
      item.note || ''
    ])
  )

  let fileName = 'account-book-all.csv'
  if (range === 'month') {
    fileName = `account-book-${formatMonth(new Date())}.csv`
  }
  if (range === 'custom') {
    fileName = `account-book-${options.startDate}-to-${options.endDate}.csv`
  }

  return {
    fileName,
    content: buildCSV(rows)
  }
}

module.exports = {
  buildCSV: buildCSVContent
}
