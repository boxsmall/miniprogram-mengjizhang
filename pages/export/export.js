const exportService = require('../../services/export')
const { formatDate, isAfterDate } = require('../../utils/format')

Page({
  data: {
    theme: 'light',
    range: 'month',
    startDate: formatDate(new Date()),
    endDate: formatDate(new Date()),
    output: '',
    savedPath: ''
  },

  onShow() {
    this.setData({ theme: getApp().globalData.theme })
  },

  changeRange(event) {
    this.setData({ range: event.currentTarget.dataset.value, output: '', savedPath: '' })
  },

  onStartChange(event) {
    this.setData({ startDate: event.detail.value })
  },

  onEndChange(event) {
    this.setData({ endDate: event.detail.value })
  },

  exportData() {
    if (this.data.range === 'custom' && isAfterDate(this.data.startDate, this.data.endDate)) {
      wx.showToast({ title: '开始日期不能晚于结束日期', icon: 'none' })
      return
    }
    const result = exportService.buildCSV({
      range: this.data.range,
      startDate: this.data.startDate,
      endDate: this.data.endDate
    })
    if (!result.content || result.content === '日期,类型,分类,金额,备注') {
      wx.showToast({ title: '暂无可导出数据', icon: 'none' })
      return
    }
    const filePath = `${wx.env.USER_DATA_PATH}/${result.fileName}`
    wx.getFileSystemManager().writeFile({
      filePath,
      data: result.content,
      encoding: 'utf8',
      success: () => {
        this.setData({ output: result.content, savedPath: filePath })
        wx.showToast({ title: '导出成功', icon: 'success' })
      },
      fail: () => {
        wx.showToast({ title: '导出失败', icon: 'none' })
      }
    })
  }
})
