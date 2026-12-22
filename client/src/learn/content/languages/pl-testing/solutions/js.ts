import type { PackSolutions } from '../../pack'
import { BT, prog } from '../../prog'

const solutions: PackSolutions = {
  changed: prog`
const numbers = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number)

let changed = 0
for (let i = 0; i < numbers.length; i += 2) {
  if (numbers[i] !== numbers[i + 1]) changed += 1
}
console.log(changed === 0 ? 'safe' : ${BT}${'$'}{changed} changed${BT})
`,
  differ: prog`
function slow(n) {
  let digits = 1
  while (n >= 10) {
    n = Math.floor(n / 10)
    digits += 1
  }
  return digits
}

function quick(n) {
  if (n < 10) return 1
  if (n < 100) return 2
  if (n <= 1000) return 3
  return 4
}

const top = Number(require('fs').readFileSync(0, 'utf8'))
let answer = 'same'
for (let n = 0; n <= top; n++) {
  if (slow(n) !== quick(n)) {
    answer = n
    break
  }
}
console.log(answer)
`,
  ago: prog`
function ago(minutes) {
  if (minutes === 0) return 'just now'
  const hours = Math.floor(minutes / 60)
  const [number, unit] = minutes < 60 ? [minutes, 'minute'] : [hours, 'hour']
  const ending = number === 1 ? '' : 's'
  return ${BT}${'$'}{number} ${'$'}{unit}${'$'}{ending} ago${BT}
}

for (const word of require('fs').readFileSync(0, 'utf8').trim().split(/\s+/)) {
  console.log(ago(Number(word)))
}
`,
  carts: prog`
const words = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/)

let total = 0
for (const word of words) {
  if (word === 'new') {
    total = 0
  } else if (word === 'end') {
    console.log(total)
  } else {
    total += Number(word)
  }
}
`,
  report: prog`
const words = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/)

let passed = 0
let tests = 0
for (let i = 0; i < words.length; i += 3) {
  const [name, got, want] = words.slice(i, i + 3)
  tests += 1
  if (got === want) {
    passed += 1
    console.log('ok', name)
  } else {
    console.log(${BT}FAIL ${'$'}{name}: ${'$'}{got}, not ${'$'}{want}${BT})
  }
}
console.log(${BT}${'$'}{passed} of ${'$'}{tests} passed${BT})
`,
}
export default solutions
