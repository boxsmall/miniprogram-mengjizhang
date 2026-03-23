Component({
  properties: {
    mode: {
      type: String,
      value: 'category'
    },
    title: {
      type: String,
      value: ''
    },
    totalText: {
      type: String,
      value: ''
    },
    items: {
      type: Array,
      value: []
    },
    maxValue: {
      type: Number,
      value: 0
    },
    dark: {
      type: Boolean,
      value: false
    }
  },

  data: {
    canvasId: ''
  },

  lifetimes: {
    attached() {
      this.setData({
        canvasId: `chart_${Date.now()}_${Math.floor(Math.random() * 10000)}`
      })
    },

    ready() {
      this.drawChart()
    }
  },

  observers: {
    'items, mode, dark, totalText, maxValue'() {
      this.drawChart()
    }
  },

  methods: {
    onItemTap(event) {
      this.triggerEvent('itemtap', event.currentTarget.dataset.item)
    },

    drawChart() {
      if (!this.data.canvasId) {
        return
      }
      wx.nextTick(() => {
        const query = this.createSelectorQuery()
        query.select(`#${this.data.canvasId}`).boundingClientRect()
        query.exec((result) => {
          const rect = result && result[0]
          if (!rect || !rect.width || !rect.height) {
            return
          }
          const ctx = wx.createCanvasContext(this.data.canvasId, this)
          ctx.clearRect(0, 0, rect.width, rect.height)
          if (this.data.mode === 'category') {
            this.drawCategoryChart(ctx, rect.width, rect.height)
          } else {
            this.drawTrendChart(ctx, rect.width, rect.height)
          }
          ctx.draw()
        })
      })
    },

    drawCategoryChart(ctx, width, height) {
      const colors = ['#ff6b6b', '#ffb347', '#c3aed6', '#ffe066', '#87ceeb', '#7ed6c6']
      const textColor = this.data.dark ? '#f7f7f7' : '#1f2430'
      const mutedColor = this.data.dark ? '#8f9bad' : '#8b9099'
      const ringColor = this.data.dark ? '#3f4653' : '#eceff3'
      const items = this.data.items || []
      const total = items.reduce((sum, item) => sum + Number(item.amount || 0), 0)
      const centerX = width / 2
      const centerY = height / 2
      const radius = Math.min(width, height) * 0.28
      const lineWidth = Math.max(16, Math.round(radius * 0.38))

      ctx.setLineCap('round')
      ctx.beginPath()
      ctx.setStrokeStyle(ringColor)
      ctx.setLineWidth(lineWidth)
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
      ctx.stroke()

      if (!total) {
        ctx.setFillStyle(textColor)
        ctx.setFontSize(14)
        ctx.setTextAlign('center')
        ctx.fillText('暂无数据', centerX, centerY + 4)
        return
      }

      let startAngle = -Math.PI / 2
      items.forEach((item, index) => {
        const amount = Number(item.amount || 0)
        const ratio = amount / total
        const sweep = ratio * Math.PI * 2
        if (!sweep) {
          return
        }
        ctx.beginPath()
        ctx.setStrokeStyle(colors[index % colors.length])
        ctx.setLineWidth(lineWidth)
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sweep, false)
        ctx.stroke()
        startAngle += sweep
      })

      ctx.setFillStyle(mutedColor)
      ctx.setFontSize(12)
      ctx.setTextAlign('center')
      ctx.fillText('本月支出', centerX, centerY - 10)
      ctx.setFillStyle(textColor)
      ctx.setFontSize(18)
      ctx.fillText(this.data.totalText || '¥ 0.00', centerX, centerY + 18)
    },

    drawTrendChart(ctx, width, height) {
      const items = this.data.items || []
      const textColor = this.data.dark ? '#f7f7f7' : '#1f2430'
      const mutedColor = this.data.dark ? '#8f9bad' : '#8b9099'
      const gridColor = this.data.dark ? '#3f4653' : '#eceff3'
      const lineColor = '#ff9eab'
      const fillColor = 'rgba(255, 158, 171, 0.18)'
      const pointColor = '#ff6b6b'
      const left = 22
      const right = width - 12
      const top = 20
      const bottom = height - 26
      const chartWidth = Math.max(0, right - left)
      const chartHeight = Math.max(0, bottom - top)
      const maxValue = Math.max(this.data.maxValue || 0, ...items.map((item) => Number(item.total || 0)))

      if (!items.length) {
        ctx.setFillStyle(textColor)
        ctx.setFontSize(14)
        ctx.setTextAlign('center')
        ctx.fillText('暂无数据', width / 2, height / 2)
        return
      }

      ctx.setStrokeStyle(gridColor)
      ctx.setLineWidth(1)
      for (let i = 0; i < 4; i += 1) {
        const y = top + (chartHeight / 3) * i
        ctx.beginPath()
        ctx.moveTo(left, y)
        ctx.lineTo(right, y)
        ctx.stroke()
      }

      const points = items.map((item, index) => {
        const x = items.length === 1 ? left + chartWidth / 2 : left + (chartWidth / (items.length - 1)) * index
        const ratio = maxValue ? Number(item.total || 0) / maxValue : 0
        const y = bottom - chartHeight * ratio
        return { x, y, item }
      })

      if (points.length) {
        ctx.beginPath()
        ctx.moveTo(points[0].x, bottom)
        points.forEach((point) => {
          ctx.lineTo(point.x, point.y)
        })
        ctx.lineTo(points[points.length - 1].x, bottom)
        ctx.closePath()
        ctx.setFillStyle(fillColor)
        ctx.fill()

        ctx.beginPath()
        points.forEach((point, index) => {
          if (index === 0) {
            ctx.moveTo(point.x, point.y)
          } else {
            ctx.lineTo(point.x, point.y)
          }
        })
        ctx.setStrokeStyle(lineColor)
        ctx.setLineWidth(3)
        ctx.stroke()
      }

      points.forEach((point) => {
        ctx.beginPath()
        ctx.setFillStyle(pointColor)
        ctx.arc(point.x, point.y, 3.5, 0, Math.PI * 2)
        ctx.fill()

        ctx.setFillStyle(mutedColor)
        ctx.setFontSize(10)
        ctx.setTextAlign('center')
        ctx.fillText(point.item.label, point.x, bottom + 18)
      })

      ctx.setFillStyle(textColor)
      ctx.setFontSize(11)
      ctx.setTextAlign('left')
      ctx.fillText('支出金额', left, 12)
    }
  }
})
