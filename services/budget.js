const storage = require('../utils/storage')
const { STORAGE_KEYS } = require('../utils/constant')
const billService = require('./bill')

function getAll() {
  return storage.get(STORAGE_KEYS.budgets, [])
}

function saveAll(list) {
  storage.set(STORAGE_KEYS.budgets, list)
  return list
}

function getMonthBudget(month) {
  return getAll().find((item) => item.month === month) || null
}

function setMonthBudget(payload) {
  const amount = Number(payload.amount)
  if (!(amount > 0)) {
    throw new Error('预算金额必须大于0')
  }
  const all = getAll()
  const target = all.find((item) => item.month === payload.month)
  if (target) {
    target.amount = amount
    target.updatedAt = Date.now()
    saveAll(all)
    return target
  }
  const next = {
    month: payload.month,
    amount,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
  all.push(next)
  saveAll(all)
  return next
}

function clearMonthBudget(month) {
  saveAll(getAll().filter((item) => item.month !== month))
}

function getMonthSummary(month) {
  const budget = getMonthBudget(month)
  const expense = billService.getMonthBills(month)
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0)
  const amount = budget ? budget.amount : 0
  return {
    month,
    budget: amount,
    expense,
    remain: amount - expense,
    progress: amount > 0 ? Math.min(expense / amount, 1) : 0,
    exceeded: amount > 0 && expense > amount
  }
}

module.exports = {
  getMonthBudget,
  setMonthBudget,
  clearMonthBudget,
  getMonthSummary
}
