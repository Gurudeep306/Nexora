const { findUser } = require('../services/users')
const log = require('../utils/log')

exports.show = function (req, res) {
  log('show', req.params.id)
  res.json(findUser(req.params.id))
}
