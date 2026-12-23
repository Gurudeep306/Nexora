import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'func main() {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const read = prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	var month string
	var count int
	fmt.Scan(&month, &count)
	good := []string{}
	for i := 1; i <= count; i++ {
		var name, text string
		fmt.Scan(&name, &text)
		amount, err := strconv.Atoi(text)
		if err != nil {
			fmt.Printf("Line %d: not a number\n", i)
			continue
		}
		good = append(good, fmt.Sprintf("%s %d", name, amount))
	}
	fmt.Println("Good lines:", len(good))
}
`
const check = swap(
  read,
  ['import (\n	"fmt"\n', 'import (\n	"errors"\n	"fmt"\n'],
  [MAIN, `func toAmount(text string) (int, error) {
	amount, err := strconv.Atoi(text)
	if err != nil {
		return 0, errors.New("not a number")
	}
	if amount <= 0 {
		return 0, errors.New("not above 0")
	}
	return amount, nil
}

${MAIN}`],
  ['		amount, err := strconv.Atoi(text)\n		if', '		amount, err := toAmount(text)\n		if'],
  [String.raw`"Line %d: not a number\n", i)`, String.raw`"Line %d: %v\n", i, err)`],
)
const save = more(swap(check, ['	"errors"\n	"fmt"\n', '	"bufio"\n	"errors"\n	"fmt"\n	"os"\n']), String.raw`
	f, err := os.Create(month + ".txt")
	if err != nil {
		panic(err)
	}
	for _, line := range good {
		fmt.Fprintln(f, line)
	}
	f.Close()

	f, err = os.Open(month + ".txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()
	lines, total := 0, 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		var name string
		var amount int
		fmt.Sscan(sc.Text(), &name, &amount)
		lines++
		total += amount
	}
	fmt.Printf("%s.txt: lines %d, sum %d\n", month, lines, total)
`)
const find = more(
  swap(save, [MAIN, `func most(month string) (string, error) {
	f, err := os.Open(month + ".txt")
	if err != nil {
		return "", err
	}
	defer f.Close()
	bestName, best := "nobody", 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		var name string
		var amount int
		fmt.Sscan(sc.Text(), &name, &amount)
		if amount > best {
			bestName, best = name, amount
		}
	}
	return fmt.Sprintf("most from %s, %d", bestName, best), nil
}

${MAIN}`]),
  `
	var wanted string
	fmt.Scan(&wanted)
	answer, err := most(wanted)
	if errors.Is(err, os.ErrNotExist) {
		answer = "no file"
	}
	fmt.Println(wanted + ": " + answer)
`,
)

const solutions: PackSolutions = {
  read,
  check,
  save,
  find,
  second: prog`
package main

import "fmt"

func main() {
	best, second := 0, 0
	for {
		var mark int
		if _, err := fmt.Scan(&mark); err != nil {
			break
		}
		if mark > best {
			second = best
			best = mark
		} else if mark < best && mark > second {
			second = mark
		}
	}
	fmt.Println(second)
}
`,
  warmest: prog`
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
	"slices"
	"strconv"
)

func main() {
	text, _ := io.ReadAll(os.Stdin)
	os.WriteFile("room.txt", text, 0o644)

	f, err := os.Open("room.txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()
	readings := []int{}
	errors := 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		if sc.Text() == "" {
			continue
		}
		n, err := strconv.Atoi(sc.Text())
		if err != nil {
			errors++
			continue
		}
		readings = append(readings, n)
	}
	if len(readings) > 0 {
		fmt.Println(slices.Max(readings), errors)
	} else {
		fmt.Println("no readings")
	}
}
`,
}
export default solutions
