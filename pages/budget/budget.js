const budgetService = require('../../services/budget')
const { formatMonth, formatMonthLabel, formatCurrency } = require('../../utils/format')

Page({
  data: {
    theme: 'light',
    month: '',
    monthLabel: '',
    inputValue: '',
    budgetText: '未设置预算',
    expenseText: '¥ 0.00',
    remainText: '¥ 0.00',
    progress: 0,
    exceeded: false,
    inputError: '',
    progressText: '0%',
    hasBudget: false
  },

  onShow() {
    const now = new Date()
    const month = formatMonth(now)
    this.setData({ theme: getApp().globalData.theme, month, monthLabel: formatMonthLabel(now) })
    this.refresh()
  },

  refresh() {
    const summary = budgetService.getMonthSummary(this.data.month)
    const hasBudget = summary.budget > 0
    this.setData({
      budgetText: hasBudget ? formatCurrency(summary.budget) : '未设置预算',
      expenseText: formatCurrency(summary.expense),
      remainText: hasBudget ? formatCurrency(summary.remain) : '未设置预算',
      progress: Math.round(summary.progress * 100),
      progressText: `${Math.round(summary.progress * 100)}%`,
      exceeded: summary.exceeded,
      inputValue: hasBudget ? String(summary.budget) : '',
      hasBudget
    })
  },

  validateInput(value) {
    if (!value) {
      this.setData({ inputError: '请输入预算金额' })
      return false
    }
    if (!/^\d{1,8}(\.\d{0,2})?$/.test(value)) {
      this.setData({ inputError: '最多8位整数，2位小数' })
      return false
    }
    if (Number(value) <= 0) {
      this.setData({ inputError: '预算金额必须大于0' })
      return false
    }
    this.setData({ inputError: '' })
    return true
  },

  onInput(event) {
    const inputValue = event.detail.value
    this.setData({ inputValue })
    this.validateInput(inputValue)
  },

  saveBudget() {
    if (!this.validateInput(this.data.inputValue)) {
      wx.showToast({ title: this.data.inputError, icon: 'none' })
      return
    }
    try {
      budgetService.setMonthBudget({ month: this.data.month, amount: this.data.inputValue })
      this.refresh()
    } catch (error) {
      wx.showToast({ title: error.message, icon: 'none' })
    }
  },

  clearBudget() {
    wx.showModal({
      title: '清空预算',
      content: '确认清空本月预算吗？',
      success: (res) => {
        if (res.confirm) {
          budgetService.clearMonthBudget(this.data.month)
          this.setData({ inputError: '' })
          this.refresh()
        }
      }
    })
  }
})
