const User = require('../models/user')
const { clean } = require('../utils/text')

function findUser(id) {
  const user = User.byId(id)
  return user && { ...user, name: clean(user.name) }
}

module.exports = { findUser }
