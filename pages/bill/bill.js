const billService = require('../../services/bill')
const categoryService = require('../../services/category')
const { formatDate, formatCurrency, formatAmount, isAfterDate } = require('../../utils/format')

Page({
  data: {
    theme: 'light',
    keyword: '',
    type: 'all',
    datePreset: 'month',
    categoryId: '',
    customStartDate: formatDate(new Date()),
    customEndDate: formatDate(new Date()),
    dateRangeInvalid: false,
    bills: [],
    categories: [],
    totalCount: 0,
    incomeText: '¥ 0.00',
    expenseText: '¥ 0.00',
    swipeBillId: '',
    touchStartX: 0,
    typeOptions: [
      { label: '全部', value: 'all' },
      { label: '支出', value: 'expense' },
      { label: '收入', value: 'income' }
    ],
    dateOptions: [
      { label: '今天', value: 'today' },
      { label: '昨天', value: 'yesterday' },
      { label: '本周', value: 'week' },
      { label: '本月', value: 'month' },
      { label: '自定义', value: 'custom' }
    ]
  },

  onShow() {
    const app = getApp()
    const pending = app.globalData.pendingBillFilter
    if (pending) {
      this.setData({
        type: pending.type || 'all',
        datePreset: pending.datePreset || 'month',
        categoryId: pending.categoryId || '',
        customStartDate: pending.startDate || this.data.customStartDate,
        customEndDate: pending.endDate || this.data.customEndDate
      })
      app.globalData.pendingBillFilter = null
    }
    this.setData({ theme: app.globalData.theme })
    this.refresh()
  },

  refresh() {
    const dateRangeInvalid = this.data.datePreset === 'custom' && isAfterDate(this.data.customStartDate, this.data.customEndDate)
    if (dateRangeInvalid) {
      this.setData({
        dateRangeInvalid,
        bills: [],
        totalCount: 0,
        incomeText: '¥ 0.00',
        expenseText: '¥ 0.00',
        swipeBillId: ''
      })
      return
    }
    const query = billService.query({
      type: this.data.type,
      datePreset: this.data.datePreset,
      categoryId: this.data.categoryId,
      keyword: this.data.keyword,
      startDate: this.data.customStartDate,
      endDate: this.data.customEndDate
    })
    const categories = this.data.type === 'all'
      ? categoryService.getList({ includeDeleted: false })
      : categoryService.getList({ type: this.data.type })
    const bills = query.list.map((item) => Object.assign({}, item, {
      amountText: `${item.type === 'expense' ? '-' : '+'}${formatAmount(item.amount)}`
    }))
    this.setData({
      dateRangeInvalid: false,
      bills,
      categories,
      totalCount: query.total,
      incomeText: formatCurrency(query.incomeTotal),
      expenseText: formatCurrency(query.expenseTotal),
      swipeBillId: ''
    })
  },

  noop() {},

  onKeywordInput(event) {
    this.setData({ keyword: event.detail.value })
    this.refresh()
  },

  onChangeType(event) {
    this.setData({ type: event.detail, categoryId: '' })
    this.refresh()
  },

  onChangeDate(event) {
    this.setData({ datePreset: event.detail })
    this.refresh()
  },

  onStartDateChange(event) {
    const customStartDate = event.detail.value
    this.setData({ customStartDate, datePreset: 'custom' })
    if (isAfterDate(customStartDate, this.data.customEndDate)) {
      this.setData({ dateRangeInvalid: true })
      wx.showToast({ title: '开始日期不能晚于结束日期', icon: 'none' })
      return
    }
    this.refresh()
  },

  onEndDateChange(event) {
    const customEndDate = event.detail.value
    this.setData({ customEndDate, datePreset: 'custom' })
    if (isAfterDate(this.data.customStartDate, customEndDate)) {
      this.setData({ dateRangeInvalid: true })
      wx.showToast({ title: '结束日期不能早于开始日期', icon: 'none' })
      return
    }
    this.refresh()
  },

  onSelectCategory(event) {
    const value = event.currentTarget.dataset.id
    this.setData({ categoryId: this.data.categoryId === value ? '' : value })
    this.refresh()
  },

  onTouchStart(event) {
    this.setData({ touchStartX: event.changedTouches[0].clientX })
  },

  onTouchEnd(event) {
    const currentX = event.changedTouches[0].clientX
    const deltaX = currentX - this.data.touchStartX
    const id = event.currentTarget.dataset.id
    if (deltaX < -40) {
      this.setData({ swipeBillId: id })
      return
    }
    if (deltaX > 30 && this.data.swipeBillId === id) {
      this.setData({ swipeBillId: '' })
    }
  },

  closeSwipe() {
    if (this.data.swipeBillId) {
      this.setData({ swipeBillId: '' })
    }
  },

  goAdd() {
    wx.navigateTo({ url: '/pages/add/add' })
  },

  openDetail(event) {
    if (this.data.swipeBillId) {
      this.setData({ swipeBillId: '' })
      return
    }
    wx.navigateTo({ url: `/pages/bill-detail/bill-detail?id=${event.currentTarget.dataset.id}` })
  },

  deleteBill(event) {
    const id = event.currentTarget.dataset.id
    wx.showModal({
      title: '删除账单',
      content: '确认删除这条账单吗？',
      success: (res) => {
        if (res.confirm) {
          billService.remove(id)
          this.refresh()
        }
      }
    })
  }
})
