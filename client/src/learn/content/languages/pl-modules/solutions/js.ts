import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  once: prog`
const names = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/)

const loaded = new Set()
for (const name of names) {
  if (loaded.has(name)) {
    console.log('keep', name)
  } else {
    console.log('load', name)
    loaded.add(name)
  }
}
`,
  pairs: prog`
const words = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/)
const pairs = []
for (let i = 0; i < words.length; i += 2) pairs.push([words[i], words[i + 1]])

const circle = pairs.some(([user, used]) => pairs.some(([a, b]) => a === used && b === user))
console.log(circle ? 'circle' : 'fine')
`,
  bulk: prog`
const input = require('fs').readFileSync(0, 'utf8')

// ---- prices ----
function total(price, quantity) {
  let amount = price * quantity
  if (quantity >= 5) amount -= 10
  return amount
}

// ---- main ----
const [price, quantity] = input.trim().split(/\s+/).map(Number)
console.log(total(price, quantity))
`,
  wallet: prog`
const input = require('fs').readFileSync(0, 'utf8')

// ---- the module ----
let balance = 100
function take(amount) {
  if (amount > balance) return -1
  balance -= amount
  return balance
}

// ---- main ----
for (const word of input.trim().split(/\s+/)) {
  console.log(take(Number(word)))
}
`,
}
export default solutions
