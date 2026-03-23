const billService = require('../../services/bill')
const categoryService = require('../../services/category')
const { formatDate } = require('../../utils/format')

Page({
  data: {
    theme: 'light',
    id: '',
    type: 'expense',
    amount: '',
    categoryId: '',
    date: '',
    note: '',
    categories: [],
    amountError: ''
  },

  onLoad(options) {
    this.setData({
      id: options.id || '',
      date: formatDate(new Date())
    })
    if (options.id) {
      const bill = billService.getById(options.id)
      if (bill) {
        this.setData({
          id: bill.id,
          type: bill.type,
          amount: String(bill.amount),
          categoryId: bill.categoryId,
          date: bill.date,
          note: bill.note
        })
      }
    }
    this.loadCategories()
    this.validateAmount(this.data.amount)
  },

  onShow() {
    this.setData({ theme: getApp().globalData.theme })
  },

  loadCategories() {
    const categories = categoryService.getList({ type: this.data.type })
    const categoryId = this.data.categoryId || (categories[0] ? categories[0].id : '')
    this.setData({ categories, categoryId })
  },

  changeType(event) {
    this.setData({ type: event.currentTarget.dataset.type, categoryId: '' })
    this.loadCategories()
  },

  validateAmount(value) {
    if (!value) {
      this.setData({ amountError: '请输入金额' })
      return false
    }
    if (!/^\d{1,8}(\.\d{0,2})?$/.test(value)) {
      this.setData({ amountError: '最多8位整数，2位小数' })
      return false
    }
    if (Number(value) <= 0) {
      this.setData({ amountError: '金额必须大于0' })
      return false
    }
    this.setData({ amountError: '' })
    return true
  },

  onAmountInput(event) {
    const amount = event.detail.value
    this.setData({ amount })
    this.validateAmount(amount)
  },

  selectCategory(event) {
    this.setData({ categoryId: event.currentTarget.dataset.id })
  },

  onDateChange(event) {
    this.setData({ date: event.detail.value })
  },

  onNoteInput(event) {
    this.setData({ note: event.detail.value.slice(0, 50) })
  },

  save() {
    if (!this.validateAmount(this.data.amount)) {
      wx.showToast({ title: this.data.amountError, icon: 'none' })
      return
    }
    const category = this.data.categories.find((item) => item.id === this.data.categoryId)
    if (!category) {
      wx.showToast({ title: '请选择分类', icon: 'none' })
      return
    }
    const payload = {
      type: this.data.type,
      amount: this.data.amount,
      categoryId: category.id,
      categoryNameSnapshot: category.name,
      categoryIconSnapshot: category.icon,
      date: this.data.date,
      note: this.data.note
    }
    try {
      if (this.data.id) {
        billService.update(this.data.id, payload)
      } else {
        billService.create(payload)
      }
      wx.navigateBack()
    } catch (error) {
      wx.showToast({ title: error.message, icon: 'none' })
    }
  }
})
