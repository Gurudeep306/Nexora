const express = require('express')
const users = require('./routes/users')

const app = express()
app.get('/users/:id', users.show)
app.listen(3000)
module.exports = app
