const rows = [{ id: '1', name: ' Asha ' }]

module.exports = {
  byId(id) {
    return rows.find((r) => r.id === id) || null
  },
}
