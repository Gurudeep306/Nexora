import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const read = prog`
place = input()
bill, people = map(int, input().split())
print(f"{place}: {bill} rupees for {people} people")
`
const share = read + 'print(f"Each: {bill // people}, left over: {bill % people}")\n'
const tip = swap(share, ['split())\n', 'split())\npercent = int(input())\n']) + 'tip = bill * percent / 100\nprint(f"With tip: {bill + tip:.2f}")\n'
const tidy = tip + 'print(f"Tip {tip:10.2f}")\nprint(f"Each{(bill + tip) / people:10.2f}")\n'

const solutions: PackSolutions = {
  read,
  share,
  tip,
  tidy,
  notes: prog`
amount = int(input())
n500 = amount // 500
amount %= 500
n100 = amount // 100
amount %= 100
print(n500, n100, amount // 10, amount % 10)
`,
  secret: prog`
letter, k = input().split()
place = ord(letter) - ord("A")
place = (place + int(k)) % 26
print(chr(ord("A") + place))
`,
}
export default solutions
