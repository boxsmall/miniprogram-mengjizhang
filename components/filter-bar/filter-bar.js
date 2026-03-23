Component({
  properties: {
    typeOptions: { type: Array, value: [] },
    dateOptions: { type: Array, value: [] },
    currentType: { type: String, value: 'all' },
    currentDatePreset: { type: String, value: 'month' }
  },

  methods: {
    changeType(event) {
      this.triggerEvent('changetype', event.currentTarget.dataset.value)
    },
    changeDate(event) {
      this.triggerEvent('changedate', event.currentTarget.dataset.value)
    }
  }
})
