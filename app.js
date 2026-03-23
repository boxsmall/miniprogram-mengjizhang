const initService = require('./services/init')
const settingsService = require('./services/settings')
const userService = require('./services/user')

App({
  globalData: {
    theme: 'light',
    pendingBillFilter: null,
    userProfile: null
  },

  onLaunch() {
    initService.bootstrap()
    this.globalData.theme = settingsService.getTheme()
    this.globalData.userProfile = userService.ensureProfile()
  },

  setTheme(theme) {
    this.globalData.theme = theme
  },

  setUserProfile(profile) {
    this.globalData.userProfile = profile
  }
})
