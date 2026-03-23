const billService = require('../../services/bill')
const { formatCurrency } = require('../../utils/format')

Page({
  data: {
    theme: 'light',
    bill: null,
    amountText: '¥ 0.00'
  },

  onLoad(options) {
    this.id = options.id
  },

  onShow() {
    const bill = billService.getById(this.id)
    if (!bill) {
      wx.navigateBack()
      return
    }
    this.setData({
      theme: getApp().globalData.theme,
      bill,
      amountText: formatCurrency(bill.amount)
    })
  },

  editBill() {
    wx.navigateTo({ url: `/pages/add/add?id=${this.id}` })
  },

  deleteBill() {
    wx.showModal({
      title: '删除账单',
      content: '确认删除这条账单吗？',
      success: (res) => {
        if (res.confirm) {
          billService.remove(this.id)
          wx.navigateBack()
        }
      }
    })
  }
})
