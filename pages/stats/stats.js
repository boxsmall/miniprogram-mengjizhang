const billService = require('../../services/bill')
const { formatCurrency, formatMonth, formatMonthLabel, getNaturalMonthRange } = require('../../utils/format')

Page({
  data: {
    theme: 'light',
    month: '',
    monthLabel: '',
    expenseText: '¥ 0.00',
    incomeText: '¥ 0.00',
    remainText: '¥ 0.00',
    chartItems: [],
    trendItems: [],
    maxTrendValue: 0,
    hasStatsData: false
  },

  onShow() {
    const app = getApp()
    const month = this.data.month || formatMonth(new Date())
    this.setData({ theme: app.globalData.theme })
    this.loadMonth(month)
  },

  loadMonth(month) {
    const bills = billService.getMonthBills(month)
    const expense = bills.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
    const income = bills.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
    const expenseMap = {}
    bills.filter((item) => item.type === 'expense').forEach((item) => {
      expenseMap[item.categoryId] = expenseMap[item.categoryId] || { name: item.categoryNameSnapshot, amount: 0, categoryId: item.categoryId }
      expenseMap[item.categoryId].amount += item.amount
    })
    const chartItems = Object.keys(expenseMap)
      .map((key) => expenseMap[key])
      .sort((a, b) => b.amount - a.amount)
      .map((item, index) => Object.assign({}, item, {
        percent: expense > 0 ? Math.round((item.amount / expense) * 100) : 0,
        colorClass: `color-${index % 5}`
      }))

    const trendItems = []
    const date = new Date(`${month}-01`)
    for (let i = 5; i >= 0; i -= 1) {
      const target = new Date(date.getFullYear(), date.getMonth() - i, 1)
      const targetMonth = formatMonth(target)
      const total = billService.getMonthBills(targetMonth).filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
      trendItems.push({ label: `${target.getMonth() + 1}月`, total })
    }
    const maxTrendValue = trendItems.reduce((max, item) => Math.max(max, item.total), 0)

    this.setData({
      month,
      monthLabel: formatMonthLabel(`${month}-01`),
      expenseText: formatCurrency(expense),
      incomeText: formatCurrency(income),
      remainText: formatCurrency(income - expense),
      chartItems,
      trendItems,
      maxTrendValue,
      hasStatsData: bills.length > 0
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

  openCategoryBills(event) {
    const detail = event.detail || {}
    const categoryId = detail.categoryId
    if (!categoryId) {
      return
    }
    const range = getNaturalMonthRange(`${this.data.month}-01`)
    getApp().globalData.pendingBillFilter = {
      type: 'expense',
      datePreset: 'custom',
      categoryId,
      startDate: range.startDate,
      endDate: range.endDate
    }
    wx.switchTab({ url: '/pages/bill/bill' })
  }
})
