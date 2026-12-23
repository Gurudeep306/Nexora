import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  share: prog`
import { readFileSync } from 'node:fs'

const [a, b, hour, shift] = readFileSync(0, 'utf8').trim().split(/\s+/).map(Number)
console.log('each', Math.floor(a / b))
console.log('exact', (a / b).toFixed(1))
console.log('clock', (((hour + shift) % 24) + 24) % 24)
`,
  marks: prog`
import { readFileSync } from 'node:fs'

const marks = readFileSync(0, 'utf8').trim().split(' ').map(Number)
const ranked = [...marks].sort((a, b) => a - b)
console.log('first', marks[0])
console.log('middle', ((ranked[1] + ranked[2]) / 2).toFixed(1))
console.log('highest', ranked[3])
`,
  words: prog`
import { readFileSync } from 'node:fs'

const [a, b] = readFileSync(0, 'utf8').trim().split(' ')
console.log('same', a === b ? 'yes' : 'no')
console.log('letters', a.length)
`,
  stock: prog`
import { readFileSync } from 'node:fs'

const stock = new Map()
for (const line of readFileSync(0, 'utf8').trim().split('\n')) {
  const [command, name, count] = line.split(' ')
  if (command === 'put') {
    stock.set(name, Number(count))
  } else if (stock.has(name)) {
    console.log(stock.get(name))
  } else {
    console.log('none')
  }
}
`,
}
export default solutions
