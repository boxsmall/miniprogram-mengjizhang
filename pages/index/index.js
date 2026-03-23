const billService = require('../../services/bill')
const { formatCurrency, formatMonthLabel, formatMonth, formatAmount } = require('../../utils/format')

Page({
  data: {
    theme: 'light',
    month: '',
    monthLabel: '',
    monthExpense: '¥ 0.00',
    monthIncome: '¥ 0.00',
    monthRemain: '¥ 0.00',
    recentBills: []
  },

  onShow() {
    const app = getApp()
    const month = this.data.month || formatMonth(new Date())
    this.setData({ theme: app.globalData.theme })
    this.loadMonth(month)
  },

  loadMonth(month) {
    const monthBills = billService.getMonthBills(month)
    const expense = monthBills.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
    const income = monthBills.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
    const recentBills = monthBills
      .slice()
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 5)
      .map((item) => Object.assign({}, item, {
        amountText: `${item.type === 'expense' ? '-' : '+'}${formatAmount(item.amount)}`
      }))

    this.setData({
      month,
      monthLabel: formatMonthLabel(`${month}-01`),
      monthExpense: formatCurrency(expense),
      monthIncome: formatCurrency(income),
      monthRemain: formatCurrency(income - expense),
      recentBills
    })
  },

  prevMonth() {
    const date = new Date(`${this.data.month}-01`)
    date.setMonth(date.getMonth() - 1)
    this.loadMonth(formatMonth(date))
  },

  nextMonth() {
    const date = new Date(`${this.data.month}-01`)
    date.setMonth(date.getMonth() + 1)
    this.loadMonth(formatMonth(date))
  },

  goAdd() {
    wx.navigateTo({ url: '/pages/add/add' })
  },

  goBill() {
    wx.switchTab({ url: '/pages/bill/bill' })
  },

  openDetail(event) {
    const detail = event.detail || {}
    const id = detail.id || event.currentTarget.dataset.id
    if (!id) {
      return
    }
    wx.navigateTo({ url: `/pages/bill-detail/bill-detail?id=${id}` })
  }
})
