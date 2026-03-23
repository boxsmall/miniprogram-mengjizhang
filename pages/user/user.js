const settingsService = require('../../services/settings')
const userService = require('../../services/user')
const { LOCAL_AVATARS } = require('../../utils/constant')

Page({
  data: {
    theme: 'light',
    menus: [
      { name: '分类管理', url: '/pages/category/category', desc: '编辑、删除和排序分类' },
      { name: '预算管理', url: '/pages/budget/budget', desc: '设置本月预算和查看进度' },
      { name: '数据导出', url: '/pages/export/export', desc: '导出 CSV 账单数据' }
    ],
    darkMode: false,
    profile: null,
    nicknameInput: '',
    avatarOptions: LOCAL_AVATARS,
    selectedAvatar: '',
    isEditing: false
  },

  onShow() {
    const theme = settingsService.getTheme()
    const profile = userService.ensureProfile()
    this.setData({
      theme,
      darkMode: theme === 'dark',
      profile,
      nicknameInput: profile.nickname,
      selectedAvatar: profile.avatar,
      isEditing: false
    })
  },

  openMenu(event) {
    wx.navigateTo({ url: event.currentTarget.dataset.url })
  },

  onThemeChange(event) {
    const theme = event.detail.value ? 'dark' : 'light'
    settingsService.setTheme(theme)
    getApp().setTheme(theme)
    this.setData({ theme, darkMode: event.detail.value })
  },

  startEdit() {
    const { profile } = this.data
    this.setData({
      isEditing: true,
      nicknameInput: profile.nickname,
      selectedAvatar: profile.avatar
    })
  },

  cancelEdit() {
    const { profile } = this.data
    this.setData({
      isEditing: false,
      nicknameInput: profile.nickname,
      selectedAvatar: profile.avatar
    })
  },

  onNicknameInput(event) {
    this.setData({
      nicknameInput: (event.detail.value || '').slice(0, 12)
    })
  },

  selectAvatar(event) {
    this.setData({
      selectedAvatar: event.currentTarget.dataset.avatar
    })
  },

  saveProfile() {
    const nickname = (this.data.nicknameInput || '').trim()
    if (!nickname) {
      wx.showToast({ title: '请输入昵称', icon: 'none' })
      return
    }
    const profile = userService.updateProfile({
      nickname,
      avatar: this.data.selectedAvatar
    })
    getApp().setUserProfile(profile)
    this.setData({
      profile,
      nicknameInput: profile.nickname,
      selectedAvatar: profile.avatar,
      isEditing: false
    })
    wx.showToast({ title: '已保存', icon: 'success' })
  }
})