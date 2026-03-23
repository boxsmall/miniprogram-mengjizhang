const categoryService = require('../../services/category')
const { DEFAULT_CATEGORIES } = require('../../utils/constant')

Page({
  data: {
    theme: 'light',
    type: 'expense',
    categories: [],
    editingId: '',
    name: '',
    icon: DEFAULT_CATEGORIES[0].icon,
    iconOptions: DEFAULT_CATEGORIES.map((item) => item.icon),
    draggingId: '',
    draggingIndex: -1,
    sortHint: ''
  },

  onShow() {
    this.setData({ theme: getApp().globalData.theme })
    this.refresh()
  },

  refresh() {
    this.setData({ categories: categoryService.getList({ type: this.data.type, includeDeleted: true }) })
  },

  changeType(event) {
    this.setData({ type: event.currentTarget.dataset.type })
    this.resetForm()
    this.clearDragging()
    this.refresh()
  },

  onNameInput(event) {
    this.setData({ name: event.detail.value.slice(0, 10) })
  },

  selectIcon(event) {
    this.setData({ icon: event.currentTarget.dataset.icon })
  },

  submitCategory() {
    try {
      if (!this.data.name) {
        wx.showToast({ title: '请输入分类名称', icon: 'none' })
        return
      }
      if (this.data.editingId) {
        categoryService.update(this.data.editingId, { name: this.data.name, icon: this.data.icon })
      } else {
        categoryService.create({ type: this.data.type, name: this.data.name, icon: this.data.icon })
      }
      this.resetForm()
      this.refresh()
    } catch (error) {
      wx.showToast({ title: error.message, icon: 'none' })
    }
  },

  startEdit(event) {
    const id = event.currentTarget.dataset.id
    const target = categoryService.getById(id)
    if (!target || target.isDefault || target.isDeleted) {
      return
    }
    this.setData({
      editingId: id,
      name: target.name,
      icon: target.icon
    })
  },

  startDrag(event) {
    const { id, index } = event.currentTarget.dataset
    const target = this.data.categories[index]
    if (!target || target.isDeleted) {
      return
    }
    this.setData({
      draggingId: id,
      draggingIndex: Number(index),
      sortHint: `正在拖拽排序：${target.name}`
    })
    wx.vibrateShort({ type: 'light' })
  },

  onListTouchMove(event) {
    if (!this.data.draggingId) {
      return
    }
    const touch = event.touches && event.touches[0]
    if (!touch) {
      return
    }
    const query = this.createSelectorQuery()
    query.selectAll('.cat-row').boundingClientRect()
    query.exec((result) => {
      const rects = result && result[0]
      if (!rects || !rects.length) {
        return
      }
      let targetIndex = rects.length - 1
      rects.some((rect, index) => {
        if (touch.clientY <= rect.top + rect.height / 2) {
          targetIndex = index
          return true
        }
        return false
      })
      if (targetIndex === this.data.draggingIndex) {
        return
      }
      const reordered = this.reorderList(this.data.categories, this.data.draggingIndex, targetIndex)
      this.setData({
        categories: reordered,
        draggingIndex: targetIndex
      })
    })
  },

  onListTouchEnd() {
    if (!this.data.draggingId) {
      return
    }
    categoryService.sort({
      type: this.data.type,
      ids: this.data.categories.map((item) => item.id)
    })
    this.clearDragging()
    this.refresh()
  },

  reorderList(list, fromIndex, toIndex) {
    const next = list.slice()
    const moved = next.splice(fromIndex, 1)[0]
    next.splice(toIndex, 0, moved)
    return next
  },

  clearDragging() {
    this.setData({
      draggingId: '',
      draggingIndex: -1,
      sortHint: ''
    })
  },

  resetForm() {
    const defaultIcon = this.data.type === 'income'
      ? DEFAULT_CATEGORIES.find((item) => item.type === 'income').icon
      : DEFAULT_CATEGORIES.find((item) => item.type === 'expense').icon
    this.setData({ editingId: '', name: '', icon: defaultIcon })
  },

  deleteCategory(event) {
    const id = event.currentTarget.dataset.id
    wx.showModal({
      title: '删除分类',
      content: '历史账单不受影响，确认删除吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            categoryService.remove(id)
            if (this.data.editingId === id) {
              this.resetForm()
            }
            this.refresh()
          } catch (error) {
            wx.showToast({ title: error.message, icon: 'none' })
          }
        }
      }
    })
  }
})
