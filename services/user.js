const storage = require('../utils/storage')
const { STORAGE_KEYS, DEFAULT_USER_PROFILE } = require('../utils/constant')

function now() {
  return Date.now()
}

function containsBrokenText(value) {
  return typeof value === 'string' && /^\?+$/.test(value)
}

function buildProfile(payload) {
  const createdAt = payload.createdAt || now()
  return {
    id: payload.id || DEFAULT_USER_PROFILE.id,
    nickname: payload.nickname || DEFAULT_USER_PROFILE.nickname,
    avatar: payload.avatar || DEFAULT_USER_PROFILE.avatar,
    createdAt,
    updatedAt: now()
  }
}

function getProfile() {
  return storage.get(STORAGE_KEYS.userProfile, null)
}

function saveProfile(profile) {
  storage.set(STORAGE_KEYS.userProfile, profile)
  return profile
}

function ensureProfile() {
  const profile = getProfile()
  if (!profile) {
    return saveProfile(buildProfile(DEFAULT_USER_PROFILE))
  }
  if (containsBrokenText(profile.nickname) || containsBrokenText(profile.avatar)) {
    return saveProfile(buildProfile({
      id: profile.id,
      nickname: DEFAULT_USER_PROFILE.nickname,
      avatar: DEFAULT_USER_PROFILE.avatar,
      createdAt: profile.createdAt
    }))
  }
  return profile
}

function updateProfile(payload) {
  const current = ensureProfile()
  const nickname = (payload.nickname || '').trim() || current.nickname
  const avatar = payload.avatar || current.avatar
  return saveProfile(buildProfile({
    id: current.id,
    nickname,
    avatar,
    createdAt: current.createdAt
  }))
}

module.exports = {
  getProfile,
  ensureProfile,
  updateProfile
}