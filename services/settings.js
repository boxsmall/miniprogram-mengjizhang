const storage = require('../utils/storage')
const { STORAGE_KEYS } = require('../utils/constant')

function getSettings() {
  return storage.get(STORAGE_KEYS.settings, { theme: 'light' })
}

function getTheme() {
  return getSettings().theme || 'light'
}

function setTheme(theme) {
  const settings = getSettings()
  const next = Object.assign({}, settings, { theme })
  storage.set(STORAGE_KEYS.settings, next)
  return theme
}

module.exports = {
  getSettings,
  getTheme,
  setTheme
}
