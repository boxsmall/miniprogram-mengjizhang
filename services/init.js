const storage = require('../utils/storage')
const { STORAGE_KEYS, DEFAULT_CATEGORIES } = require('../utils/constant')
const userService = require('./user')

function withTimestamps(item) {
  const now = Date.now()
  return Object.assign({}, item, { createdAt: now, updatedAt: now })
}

function containsBrokenText(value) {
  return typeof value === 'string' && /^\?+$/.test(value)
}

function repairCategories() {
  const saved = storage.get(STORAGE_KEYS.categories, [])
  if (!saved.length) {
    const next = DEFAULT_CATEGORIES.map(withTimestamps)
    storage.set(STORAGE_KEYS.categories, next)
    return next
  }
  const defaultsById = DEFAULT_CATEGORIES.reduce((map, item) => {
    map[item.id] = item
    return map
  }, {})
  let changed = false
  const repaired = saved.map((item) => {
    const fallback = defaultsById[item.id]
    const next = Object.assign({}, item)
    if (fallback) {
      if (containsBrokenText(next.name)) {
        next.name = fallback.name
        changed = true
      }
      if (!next.icon || containsBrokenText(next.icon)) {
        next.icon = fallback.icon
        changed = true
      }
    }
    return next
  })
  if (changed) {
    storage.set(STORAGE_KEYS.categories, repaired)
  }
  return repaired
}

function repairBills(categories) {
  const saved = storage.get(STORAGE_KEYS.bills, [])
  if (!saved.length) {
    return saved
  }
  const categoriesById = categories.reduce((map, item) => {
    map[item.id] = item
    return map
  }, {})
  let changed = false
  const repaired = saved.map((item) => {
    const next = Object.assign({}, item)
    const category = categoriesById[next.categoryId]
    if (category && containsBrokenText(next.categoryNameSnapshot)) {
      next.categoryNameSnapshot = category.name
      changed = true
    }
    if (category && (!next.categoryIconSnapshot || containsBrokenText(next.categoryIconSnapshot))) {
      next.categoryIconSnapshot = category.icon
      changed = true
    }
    return next
  })
  if (changed) {
    storage.set(STORAGE_KEYS.bills, repaired)
  }
  return repaired
}

function bootstrap() {
  const initialized = storage.get(STORAGE_KEYS.initFlag, false)
  if (!initialized) {
    storage.set(STORAGE_KEYS.categories, DEFAULT_CATEGORIES.map(withTimestamps))
    storage.set(STORAGE_KEYS.bills, [])
    storage.set(STORAGE_KEYS.budgets, [])
    storage.set(STORAGE_KEYS.settings, { theme: 'light' })
    storage.set(STORAGE_KEYS.initFlag, true)
  }
  const categories = repairCategories()
  repairBills(categories)
  userService.ensureProfile()
}

module.exports = {
  bootstrap
}