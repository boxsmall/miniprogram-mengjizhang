const storage = require('../utils/storage')
const { STORAGE_KEYS } = require('../utils/constant')

function getAll() {
  return storage.get(STORAGE_KEYS.categories, [])
}

function saveAll(list) {
  storage.set(STORAGE_KEYS.categories, list)
  return list
}

function getList(options = {}) {
  const { type, includeDeleted = false } = options
  return getAll()
    .filter((item) => !type || item.type === type)
    .filter((item) => includeDeleted || !item.isDeleted)
    .sort((a, b) => a.sort - b.sort)
}

function getById(id) {
  return getAll().find((item) => item.id === id)
}

function create(payload) {
  const all = getAll()
  const sameType = all.filter((item) => item.type === payload.type)
  const duplicated = sameType.find((item) => !item.isDeleted && item.name === payload.name)
  if (duplicated) {
    throw new Error('同一类型下分类名称不能重复')
  }
  const now = Date.now()
  const next = {
    id: `cat_custom_${now}`,
    type: payload.type,
    name: payload.name,
    icon: payload.icon,
    isDefault: false,
    isDeleted: false,
    sort: sameType.length + 1,
    createdAt: now,
    updatedAt: now
  }
  all.push(next)
  saveAll(all)
  return next
}

function update(id, payload) {
  const all = getAll()
  const target = all.find((item) => item.id === id)
  if (!target) {
    throw new Error('分类不存在')
  }
  if (target.isDefault) {
    throw new Error('默认分类不可编辑')
  }
  const duplicated = all.find((item) => item.type === target.type && item.id !== id && !item.isDeleted && item.name === payload.name)
  if (duplicated) {
    throw new Error('同一类型下分类名称不能重复')
  }
  target.name = payload.name
  target.icon = payload.icon
  target.updatedAt = Date.now()
  saveAll(all)
  return target
}

function remove(id) {
  const all = getAll()
  const target = all.find((item) => item.id === id)
  if (!target) {
    throw new Error('分类不存在')
  }
  if (target.isDefault) {
    throw new Error('默认分类不可删除')
  }
  target.isDeleted = true
  target.updatedAt = Date.now()
  saveAll(all)
  return target
}

function sort(options) {
  const { type, ids } = options
  const all = getAll()
  ids.forEach((id, index) => {
    const target = all.find((item) => item.type === type && item.id === id)
    if (target) {
      target.sort = index + 1
      target.updatedAt = Date.now()
    }
  })
  saveAll(all)
  return getList({ type, includeDeleted: true })
}

function move(id, direction) {
  const current = getById(id)
  if (!current) {
    throw new Error('分类不存在')
  }
  const list = getList({ type: current.type, includeDeleted: true }).slice()
  const index = list.findIndex((item) => item.id === id)
  if (index < 0) {
    throw new Error('分类不存在')
  }
  const targetIndex = direction === 'up' ? index - 1 : index + 1
  if (targetIndex < 0 || targetIndex >= list.length) {
    return list
  }
  list[index] = list.splice(targetIndex, 1, list[index])[0]
  return sort({ type: current.type, ids: list.map((item) => item.id) })
}

module.exports = {
  getAll,
  getList,
  getById,
  create,
  update,
  remove,
  sort,
  move
}
