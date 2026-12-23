import type { PackSolutions } from '../../pack'
import { BT, prog } from '../../prog'

const solutions: PackSolutions = {
  total: prog`
import { readFileSync } from 'node:fs'

const total = (expenses) => expenses.reduce((sum, [, amount]) => sum + amount, 0)

const expenses = []
for (const line of readFileSync(0, 'utf8').trim().split('\n')) {
  const [, category, text] = line.split(' ')
  const amount = Number(text)
  expenses.push([category, amount])
}
console.log('total', total(expenses))
`,
  refuse: prog`
import { readFileSync } from 'node:fs'

const total = (expenses) => expenses.reduce((sum, [, amount]) => sum + amount, 0)

const expenses = []
for (const line of readFileSync(0, 'utf8').trim().split('\n')) {
  const [, category, text] = line.split(' ')
  const amount = Number(text)
  if (amount < 1) {
    console.log('refused', amount)
    continue
  }
  expenses.push([category, amount])
}
console.log('total', total(expenses))
`,
  undo: prog`
import { readFileSync } from 'node:fs'

const total = (expenses) => expenses.reduce((sum, [, amount]) => sum + amount, 0)

const expenses = []
for (const line of readFileSync(0, 'utf8').trim().split('\n')) {
  const [command, category, text] = line.split(' ')
  if (command === 'undo') {
    expenses.pop()
    continue
  }
  const amount = Number(text)
  if (amount < 1) {
    console.log('refused', amount)
    continue
  }
  expenses.push([category, amount])
}
console.log('total', total(expenses))
`,
  groups: prog`
import { readFileSync } from 'node:fs'

const total = (expenses) => expenses.reduce((sum, [, amount]) => sum + amount, 0)

function byCategory(expenses) {
  const sums = new Map()
  for (const [category, amount] of expenses) {
    sums.set(category, (sums.get(category) ?? 0) + amount)
  }
  return sums
}

function report(expenses) {
  for (const [category, sum] of byCategory(expenses)) {
    console.log(category, sum)
  }
  console.log('total', total(expenses))
}

const expenses = []
for (const line of readFileSync(0, 'utf8').trim().split('\n')) {
  const [command, category, text] = line.split(' ')
  if (command === 'undo') {
    expenses.pop()
    continue
  }
  const amount = Number(text)
  if (amount < 1) {
    console.log('refused', amount)
    continue
  }
  expenses.push([category, amount])
}
report(expenses)
`,
  order: prog`
import { readFileSync } from 'node:fs'

const total = (expenses) => expenses.reduce((sum, [, amount]) => sum + amount, 0)

function byCategory(expenses) {
  const sums = new Map()
  for (const [category, amount] of expenses) {
    sums.set(category, (sums.get(category) ?? 0) + amount)
  }
  return sums
}

function report(expenses) {
  const ranked = [...byCategory(expenses)].sort((a, b) => b[1] - a[1])
  for (const [category, sum] of ranked) {
    console.log(category, sum)
  }
  console.log('total', total(expenses))
}

const expenses = []
for (const line of readFileSync(0, 'utf8').trim().split('\n')) {
  const [command, category, text] = line.split(' ')
  if (command === 'undo') {
    expenses.pop()
    continue
  }
  const amount = Number(text)
  if (amount < 1) {
    console.log('refused', amount)
    continue
  }
  expenses.push([category, amount])
}
report(expenses)
`,
  limits: prog`
import { readFileSync } from 'node:fs'

const total = (expenses) => expenses.reduce((sum, [, amount]) => sum + amount, 0)

function byCategory(expenses) {
  const sums = new Map()
  for (const [category, amount] of expenses) {
    sums.set(category, (sums.get(category) ?? 0) + amount)
  }
  return sums
}

function report(expenses, limits) {
  const ranked = [...byCategory(expenses)].sort((a, b) => b[1] - a[1])
  for (const [category, sum] of ranked) {
    const over = sum - (limits.get(category) ?? sum)
    let line = ${BT}${'$'}{category} ${'$'}{sum}${BT}
    if (over > 0) line += ${BT} over by ${'$'}{over}${BT}
    console.log(line)
  }
  console.log('total', total(expenses))
}

const expenses = []
const limits = new Map()
for (const line of readFileSync(0, 'utf8').trim().split('\n')) {
  const [command, category, text] = line.split(' ')
  if (command === 'undo') {
    expenses.pop()
    continue
  }
  const amount = Number(text)
  if (command === 'limit') {
    limits.set(category, amount)
    continue
  }
  if (amount < 1) {
    console.log('refused', amount)
    continue
  }
  expenses.push([category, amount])
}
report(expenses, limits)
`,
  count: prog`
import { readFileSync } from 'node:fs'

const lines = readFileSync(0, 'utf8').replace(/\n$/, '').split('\n')
let words = 0
for (const line of lines) {
  words += line.split(/\s+/).filter((word) => word !== '').length
}

console.log('lines', lines.length)
console.log('words', words)
`,
  clean: prog`
import { readFileSync } from 'node:fs'

const clean = (word) => word.toLowerCase().replace(/[^a-z]/g, '')
const wordsOf = (line) => line.split(/\s+/).map(clean).filter((word) => word !== '')
const byName = (a, b) => (a < b ? -1 : 1)

const lines = readFileSync(0, 'utf8').replace(/\n$/, '').split('\n')
let words = 0
const counts = new Map()
for (const line of lines) {
  for (const word of wordsOf(line)) {
    words++
    counts.set(word, (counts.get(word) ?? 0) + 1)
  }
}

console.log('lines', lines.length)
console.log('words', words)
console.log('different', counts.size)
`,
  top: prog`
import { readFileSync } from 'node:fs'

const clean = (word) => word.toLowerCase().replace(/[^a-z]/g, '')
const wordsOf = (line) => line.split(/\s+/).map(clean).filter((word) => word !== '')
const byName = (a, b) => (a < b ? -1 : 1)

const TOP = 3
function mostUsed(counts) {
  const names = [...counts.keys()]
  names.sort((a, b) => counts.get(b) - counts.get(a) || byName(a, b))
  return names.slice(0, TOP)
}

const lines = readFileSync(0, 'utf8').replace(/\n$/, '').split('\n')
let words = 0
const counts = new Map()
for (const line of lines) {
  for (const word of wordsOf(line)) {
    words++
    counts.set(word, (counts.get(word) ?? 0) + 1)
  }
}

console.log('lines', lines.length)
console.log('words', words)
console.log('different', counts.size)
for (const word of mostUsed(counts)) {
  console.log(word, counts.get(word))
}
`,
  ignore: prog`
import { readFileSync } from 'node:fs'

const clean = (word) => word.toLowerCase().replace(/[^a-z]/g, '')
const wordsOf = (line) => line.split(/\s+/).map(clean).filter((word) => word !== '')
const byName = (a, b) => (a < b ? -1 : 1)

const TOP = 3
function mostUsed(counts, ignored) {
  const names = [...counts.keys()].filter((word) => !ignored.includes(word))
  names.sort((a, b) => counts.get(b) - counts.get(a) || byName(a, b))
  return names.slice(0, TOP)
}

const lines = readFileSync(0, 'utf8').replace(/\n$/, '').split('\n')
const ignored = wordsOf(lines.shift())
let words = 0
const counts = new Map()
for (const line of lines) {
  for (const word of wordsOf(line)) {
    words++
    counts.set(word, (counts.get(word) ?? 0) + 1)
  }
}

console.log('lines', lines.length)
console.log('words', words)
console.log('different', counts.size)
for (const word of mostUsed(counts, ignored)) {
  console.log(word, counts.get(word))
}
`,
  where: prog`
import { readFileSync } from 'node:fs'

const clean = (word) => word.toLowerCase().replace(/[^a-z]/g, '')
const wordsOf = (line) => line.split(/\s+/).map(clean).filter((word) => word !== '')
const byName = (a, b) => (a < b ? -1 : 1)

const TOP = 3
function mostUsed(counts, ignored) {
  const names = [...counts.keys()].filter((word) => !ignored.includes(word))
  names.sort((a, b) => counts.get(b) - counts.get(a) || byName(a, b))
  return names.slice(0, TOP)
}

const lines = readFileSync(0, 'utf8').replace(/\n$/, '').split('\n')
const ignored = wordsOf(lines.shift())
let words = 0
const counts = new Map()
const foundOn = new Map()
for (const [i, line] of lines.entries()) {
  for (const word of wordsOf(line)) {
    words++
    counts.set(word, (counts.get(word) ?? 0) + 1)
    if (!foundOn.has(word)) foundOn.set(word, new Set())
    foundOn.get(word).add(i + 1)
  }
}

console.log('lines', lines.length)
console.log('words', words)
console.log('different', counts.size)
for (const word of mostUsed(counts, ignored)) {
  console.log(${BT}${'$'}{word} ${'$'}{counts.get(word)}: ${'$'}{[...foundOn.get(word)].join(' ')}${BT})
}
`,
  lengths: prog`
import { readFileSync } from 'node:fs'

const clean = (word) => word.toLowerCase().replace(/[^a-z]/g, '')
const wordsOf = (line) => line.split(/\s+/).map(clean).filter((word) => word !== '')
const byName = (a, b) => (a < b ? -1 : 1)

const TOP = 3
function mostUsed(counts, ignored) {
  const names = [...counts.keys()].filter((word) => !ignored.includes(word))
  names.sort((a, b) => counts.get(b) - counts.get(a) || byName(a, b))
  return names.slice(0, TOP)
}

const lines = readFileSync(0, 'utf8').replace(/\n$/, '').split('\n')
const ignored = wordsOf(lines.shift())
let words = 0
const counts = new Map()
const foundOn = new Map()
const lengths = new Map()
for (const [i, line] of lines.entries()) {
  for (const word of wordsOf(line)) {
    words++
    counts.set(word, (counts.get(word) ?? 0) + 1)
    if (!foundOn.has(word)) foundOn.set(word, new Set())
    foundOn.get(word).add(i + 1)
    lengths.set(word.length, (lengths.get(word.length) ?? 0) + 1)
  }
}

console.log('lines', lines.length)
console.log('words', words)
console.log('different', counts.size)
for (const word of mostUsed(counts, ignored)) {
  console.log(${BT}${'$'}{word} ${'$'}{counts.get(word)}: ${'$'}{[...foundOn.get(word)].join(' ')}${BT})
}
for (const length of [...lengths.keys()].sort((a, b) => a - b)) {
  console.log(length, '#'.repeat(lengths.get(length)))
}
`,
  place: prog`
import { readFileSync } from 'node:fs'

function find(grid, mark) {
  const r = grid.findIndex((row) => row.includes(mark))
  return [r, grid[r].indexOf(mark)]
}

const words = readFileSync(0, 'utf8').trim().split(/\s+/)
const rows = Number(words[0])
const grid = words.slice(1, rows + 1)
const [r, c] = find(grid, '@')
console.log('at', r + 1, c + 1)
`,
  walk: prog`
import { readFileSync } from 'node:fs'

const STEPS = { n: [-1, 0], e: [0, 1], s: [1, 0], w: [0, -1] }

function find(grid, mark) {
  const r = grid.findIndex((row) => row.includes(mark))
  return [r, grid[r].indexOf(mark)]
}

function canEnter(grid, r, c) {
  if (r < 0 || r === grid.length || c < 0 || c === grid[0].length) return false
  return grid[r][c] !== '#'
}

const words = readFileSync(0, 'utf8').trim().split(/\s+/)
const rows = Number(words[0])
const grid = words.slice(1, rows + 1)
const moves = words[rows + 1]
let [r, c] = find(grid, '@')
for (const move of moves) {
  const [down, right] = STEPS[move]
  if (!canEnter(grid, r + down, c + right)) continue
  r += down
  c += right
}
console.log('at', r + 1, c + 1)
`,
  coins: prog`
import { readFileSync } from 'node:fs'

const STEPS = { n: [-1, 0], e: [0, 1], s: [1, 0], w: [0, -1] }

function find(grid, mark) {
  const r = grid.findIndex((row) => row.includes(mark))
  return [r, grid[r].indexOf(mark)]
}

function canEnter(grid, r, c) {
  if (r < 0 || r === grid.length || c < 0 || c === grid[0].length) return false
  return grid[r][c] !== '#'
}

const words = readFileSync(0, 'utf8').trim().split(/\s+/)
const rows = Number(words[0])
const grid = words.slice(1, rows + 1).map((row) => [...row])
const moves = words[rows + 1]
let [r, c] = find(grid, '@')
let coins = 0
for (const move of moves) {
  const [down, right] = STEPS[move]
  if (!canEnter(grid, r + down, c + right)) continue
  r += down
  c += right
  if (grid[r][c] === 'o') coins++
  grid[r][c] = '.'
}
console.log('at', r + 1, c + 1)
console.log('coins', coins)
`,
  door: prog`
import { readFileSync } from 'node:fs'

const STEPS = { n: [-1, 0], e: [0, 1], s: [1, 0], w: [0, -1] }

function find(grid, mark) {
  const r = grid.findIndex((row) => row.includes(mark))
  return [r, grid[r].indexOf(mark)]
}

function canEnter(grid, r, c, hasKey) {
  if (r < 0 || r === grid.length || c < 0 || c === grid[0].length) return false
  if (grid[r][c] === 'D') return hasKey
  return grid[r][c] !== '#'
}

const words = readFileSync(0, 'utf8').trim().split(/\s+/)
const rows = Number(words[0])
const grid = words.slice(1, rows + 1).map((row) => [...row])
const moves = words[rows + 1]
let [r, c] = find(grid, '@')
let coins = 0
let hasKey = false
for (const move of moves) {
  const [down, right] = STEPS[move]
  if (!canEnter(grid, r + down, c + right, hasKey)) continue
  r += down
  c += right
  if (grid[r][c] === 'o') coins++
  if (grid[r][c] === 'k') hasKey = true
  grid[r][c] = '.'
}
console.log('at', r + 1, c + 1)
console.log('coins', coins)
`,
  lamp: prog`
import { readFileSync } from 'node:fs'

const STEPS = { n: [-1, 0], e: [0, 1], s: [1, 0], w: [0, -1] }

function find(grid, mark) {
  const r = grid.findIndex((row) => row.includes(mark))
  return [r, grid[r].indexOf(mark)]
}

function canEnter(grid, r, c, hasKey) {
  if (r < 0 || r === grid.length || c < 0 || c === grid[0].length) return false
  if (grid[r][c] === 'D') return hasKey
  return grid[r][c] !== '#'
}

const words = readFileSync(0, 'utf8').trim().split(/\s+/)
const rows = Number(words[0])
const grid = words.slice(1, rows + 1).map((row) => [...row])
const moves = words[rows + 1]
const oil = Number(words[rows + 2])
let [r, c] = find(grid, '@')
let coins = 0
let hasKey = false
let steps = 0
let end = 'inside'
for (const move of moves) {
  const [down, right] = STEPS[move]
  if (!canEnter(grid, r + down, c + right, hasKey)) continue
  r += down
  c += right
  steps++
  if (grid[r][c] === 'o') coins++
  if (grid[r][c] === 'k') hasKey = true
  if (grid[r][c] === 'X') {
    end = 'out'
    break
  }
  grid[r][c] = '.'
  if (steps === oil) {
    end = 'dark'
    break
  }
}
console.log('at', r + 1, c + 1)
console.log('coins', coins)
console.log(${BT}${'$'}{end}, steps ${'$'}{steps}${BT})
`,
  draw: prog`
import { readFileSync } from 'node:fs'

const STEPS = { n: [-1, 0], e: [0, 1], s: [1, 0], w: [0, -1] }

function find(grid, mark) {
  const r = grid.findIndex((row) => row.includes(mark))
  return [r, grid[r].indexOf(mark)]
}

function canEnter(grid, r, c, hasKey) {
  if (r < 0 || r === grid.length || c < 0 || c === grid[0].length) return false
  if (grid[r][c] === 'D') return hasKey
  return grid[r][c] !== '#'
}

const words = readFileSync(0, 'utf8').trim().split(/\s+/)
const rows = Number(words[0])
const grid = words.slice(1, rows + 1).map((row) => [...row])
const moves = words[rows + 1]
const oil = Number(words[rows + 2])
let [r, c] = find(grid, '@')
grid[r][c] = '.'
let coins = 0
let hasKey = false
let steps = 0
let end = 'inside'
for (const move of moves) {
  const [down, right] = STEPS[move]
  if (!canEnter(grid, r + down, c + right, hasKey)) continue
  r += down
  c += right
  steps++
  if (grid[r][c] === 'o') coins++
  if (grid[r][c] === 'k') hasKey = true
  if (grid[r][c] === 'X') {
    end = 'out'
    break
  }
  grid[r][c] = '.'
  if (steps === oil) {
    end = 'dark'
    break
  }
}
console.log('at', r + 1, c + 1)
console.log('coins', coins)
console.log(${BT}${'$'}{end}, steps ${'$'}{steps}${BT})
grid[r][c] = '@'
for (const row of grid) console.log(row.join(''))
`,
}
export default solutions
