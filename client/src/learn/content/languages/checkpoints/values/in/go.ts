import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'go',
  starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	place, _ := in.ReadString('\n')
	place = strings.TrimSpace(place)

	fmt.Println(place)
}
`,
  idioms: {
    read: 'Keep reading from the same `in`: `fmt.Fscan(in, &bill, &people)`.',
    share: 'Two `int` divided give an `int`, so nothing has to be cut off.',
    tip: 'Go never mixes `int` and `float64` by itself: write `float64(bill)`.',
    tidy: 'Width and digits in one gap: `%10.2f`.',
    notes: 'Take the notes off step by step: `amount %= 500`.',
    secret: 'A letter is a number of type `byte` or `rune`. `%c` prints it as a letter.',
  },
  tasks: {
    notes: {
      starter: prog`
package main

import "fmt"

func main() {
	var amount int
	fmt.Scan(&amount)

	fmt.Println(amount)
}
`,
    },
    secret: {
      starter: prog`
package main

import "fmt"

func main() {
	var letter rune
	var k int
	fmt.Scanf("%c %d", &letter, &k)

	fmt.Printf("%c %d\n", letter, k)
}
`,
    },
  },
  questions: {
    copy: { code: 'a := {=a}\nb := a\na = a + {=c}\nfmt.Println(b, a)' },
    bits: { code: 'a := {=a}\nb := {=b}\nfmt.Println(a&b, a|b, a^b)' },
    average: { code: 'a := {=a}\nb := {=b}\naverage := float64((a + b) / 2)\nfmt.Println(average)', line: 3, fix: 'average := float64(a+b) / 2', why: 'Two `int` are divided first, so the half is already lost when `float64` gets the number.' },
    join: { code: 'a := "{=a}"\nb := "{=b}"\nfmt.Println(a + b)' },
    update: { code: 'x := {=x}\ny := x * 2\nx = y - 1\ny = y + x\nfmt.Println(x, y)' },
    'read-two': { code: 'var a, b string\nfmt.Scan(&a, &b)\nfmt.Println(a + b)', line: 1, fix: 'var a, b int', why: '`Scan` reads what the variable can hold. Into a `string` it reads text, and `+` puts two texts together.' },
    divide: { code: 'a := {=a}\nb := {=b}\nfmt.Println(a/b, a%b)' },
    letter: { code: "letter := '{=a}'\nletter = letter + {=k}\nfmt.Println(string(letter))" },
    equal: { code: 'a := {=a}\nb := {=b}\nfmt.Println(a+b == {=s})', prints: ['false\n', 'true\n'] },
    shift: { code: 'n := {=n}\nfmt.Println(n<<{=k}, n>>1)' },
  },
}
export default pack
