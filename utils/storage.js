function get(key, fallbackValue) {
  try {
    const value = wx.getStorageSync(key)
    return value === '' ? fallbackValue : value
  } catch (error) {
    return fallbackValue
  }
}

function set(key, value) {
  wx.setStorageSync(key, value)
  return value
}

module.exports = {
  get,
  set
}
