Component({
  properties: {
    item: {
      type: Object,
      value: {}
    },
    showDate: {
      type: Boolean,
      value: false
    },
    compact: {
      type: Boolean,
      value: false
    }
  },

  methods: {
    onTap() {
      this.triggerEvent('tap', this.properties.item)
    },
    onLongPress() {
      this.triggerEvent('longpress', this.properties.item)
    }
  }
})
