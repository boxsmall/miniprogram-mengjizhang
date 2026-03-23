const storage = require('../utils/storage')
const { STORAGE_KEYS } = require('../utils/constant')
const { getDateRangeByPreset, formatMonth } = require('../utils/format')

function getAll() {
  return storage.get(STORAGE_KEYS.bills, [])
}

function saveAll(list) {
  storage.set(STORAGE_KEYS.bills, list)
  return list
}

function validateAmount(amount) {
  const value = String(amount)
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(value)) {
    throw new Error('金额格式不正确')
  }
  if (Number(amount) <= 0) {
    throw new Error('金额必须大于0')
  }
}

function create(payload) {
  validateAmount(payload.amount)
  const now = Date.now()
  const next = {
    id: `bill_${now}`,
    type: payload.type,
    amount: Number(payload.amount),
    categoryId: payload.categoryId,
    categoryNameSnapshot: payload.categoryNameSnapshot,
    categoryIconSnapshot: payload.categoryIconSnapshot,
    date: payload.date,
    note: payload.note || '',
    createdAt: now,
    updatedAt: now
  }
  const all = getAll()
  all.unshift(next)
  saveAll(all)
  return next
}

function update(id, payload) {
  const all = getAll()
  const target = all.find((item) => item.id === id)
  if (!target) {
    throw new Error('账单不存在')
  }
  if (payload.amount != null) {
    validateAmount(payload.amount)
    payload.amount = Number(payload.amount)
  }
  Object.assign(target, payload, { updatedAt: Date.now() })
  saveAll(all)
  return target
}

function remove(id) {
  saveAll(getAll().filter((item) => item.id !== id))
}

function getById(id) {
  return getAll().find((item) => item.id === id)
}

function query(options = {}) {
  const type = options.type || 'all'
  const datePreset = options.datePreset || 'month'
  const keyword = (options.keyword || '').trim()
  const categoryId = options.categoryId || ''
  const range = getDateRangeByPreset(datePreset, options.startDate, options.endDate)
  const list = getAll()
    .filter((item) => type === 'all' || item.type === type)
    .filter((item) => !categoryId || item.categoryId === categoryId)
    .filter((item) => item.date >= range.startDate && item.date <= range.endDate)
    .filter((item) => !keyword || item.note.indexOf(keyword) > -1)
    .sort((a, b) => (a.date === b.date ? b.updatedAt - a.updatedAt : (a.date > b.date ? -1 : 1)))
  return {
    list,
    total: list.length,
    incomeTotal: list.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0),
    expenseTotal: list.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
  }
}

function getRecent(limit = 5) {
  return getAll().slice().sort((a, b) => b.updatedAt - a.updatedAt).slice(0, limit)
}

function getMonthBills(month) {
  return getAll().filter((item) => formatMonth(item.date) === month)
}

module.exports = {
  create,
  update,
  remove,
  getById,
  query,
  getRecent,
  getMonthBills,
  getAll
}
