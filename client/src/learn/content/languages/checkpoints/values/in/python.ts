import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'python',
  starter: prog`
place = input()
print(place)
`,
  idioms: {
    read: 'An f-string for the text, and `map(int, input().split())` for numbers on one line.',
    share: '`//` and `%` side by side, or both at once: `each, left = divmod(bill, people)`.',
    tip: 'Name it `tip`, and round only when printing: `{bill + tip:.2f}`.',
    tidy: 'Width and digits in one gap: `{tip:10.2f}`.',
    notes: 'Take the notes off step by step: `amount %= 500`.',
    secret: '`ord` and `chr` go between a letter and its number.',
  },
  tasks: {
    notes: {
      starter: prog`
amount = int(input())
print(amount)
`,
    },
    secret: {
      starter: prog`
letter, k = input().split()
k = int(k)
print(letter, k)
`,
    },
  },
  questions: {
    copy: { code: 'a = {=a}\nb = a\na = a + {=c}\nprint(b, a)' },
    bits: { code: 'a = {=a}\nb = {=b}\nprint(a & b, a | b, a ^ b)' },
    average: { code: 'a = {=a}\nb = {=b}\naverage = a + b / 2\nprint(average)', line: 3, fix: 'average = (a + b) / 2', why: '`/` goes before `+`, so only `b` is halved. Brackets make the sum come first.' },
    join: { code: 'a = "{=a}"\nb = "{=b}"\nprint(a + b)' },
    update: { code: 'x = {=x}\ny = x * 2\nx = y - 1\ny = y + x\nprint(x, y)' },
    'read-two': { code: 'a, b = input().split()\nprint(a + b)', line: [1, 2], fix: 'a, b = map(int, input().split())', why: 'What is read is text, and `+` puts two texts together. Turn both into numbers as you read them.' },
    divide: { code: 'a = {=a}\nb = {=b}\nprint(a // b, a % b)' },
    letter: { code: 'code = ord("{=a}")\ncode = code + {=k}\nprint(chr(code))' },
    equal: { code: 'a = {=a}\nb = {=b}\nprint(a + b == {=s})', prints: ['False\n', 'True\n'] },
    shift: { code: 'n = {=n}\nprint(n << {=k}, n >> 1)' },
  },
}
export default pack
