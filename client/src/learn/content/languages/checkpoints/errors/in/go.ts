import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'go',
  starter: prog`
package main

import "fmt"

func main() {
	var month string
	var count int
	fmt.Scan(&month, &count)
	good := 0
	for i := 1; i <= count; i++ {
		var name, text string
		fmt.Scan(&name, &text)
	}
	fmt.Println("Good lines:", good)
}
`,
  idioms: {
    read: 'Ask about `err` at once, and `continue` with the next line.',
    check: 'The error is the second result: `return 0, errors.New("…")`. If all is well it is `nil`.',
    save: 'Close it before you open it again. For the reading, `defer f.Close()` right after the open.',
    find: '`errors.Is(err, os.ErrNotExist)` asks for this one reason.',
    second: 'Sorting would do it too. Finding a mistake is another skill.',
    warmest: '`slices.Max` stops the program if the list is empty. So ask first.',
  },
  tasks: {
    second: { starter: prog`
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
			best = mark
		} else if mark > second {
			second = mark
		}
	}
	fmt.Println(second)
}
` },
    warmest: { starter: prog`
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
)

func main() {
	text, _ := io.ReadAll(os.Stdin)
	os.WriteFile("room.txt", text, 0o644)

	f, err := os.Open("room.txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		fmt.Println(sc.Text())
	}
}
` },
  },
  questions: {
    way: { top: 'func work(n int) error {\n	fmt.Print("1 ")\n	if n < 0 {\n		return errors.New("below 0")\n	}\n	fmt.Print("2 ")\n	return nil\n}', code: 'if err := work({=n}); err != nil {\n	fmt.Print("3 ")\n}\nfmt.Println("4")' },
    modes: { code: 'os.WriteFile("list.txt", []byte("{=a}\\n"), 0o644)\nos.WriteFile("list.txt", []byte("{=b}\\n"), 0o644)\nf, _ := os.OpenFile("list.txt", os.O_APPEND|os.O_WRONLY, 0o644)\nfmt.Fprintln(f, "{=c}")\nf.Close()\n\ntext, _ := os.ReadFile("list.txt")\nfmt.Print(string(text))' },
    trace: { code: 'xs := []int{{=a}, {=b}, {=c}, {=d}}\nbest := xs[0]\nfor _, x := range xs {\n	if x > best {\n		best = x\n	}\n	fmt.Print(best, " ")\n}' },
    menu: { top: 'var menu = map[string]int{"tea": 20, "milk": 30}\n\nfunc total(items []string) (int, error) {\n	result := 0\n	for _, item := range items {\n		p, ok := menu[item]\n		if !ok {\n			return 0, errors.New("not on the menu")\n		}\n		result += p\n	}\n	return result, nil\n}', code: 't, err := total([]string{"tea", "{=x}", "milk"})\nif err != nil {\n	fmt.Println("no bill")\n} else {\n	fmt.Println(t)\n}' },
    warmer: { code: 'xs := []int{{=a}, {=b}, {=c}, {=d}}\nwarmer := 0\nfor i := 1; i < len(xs); i++ {\n	if xs[i] > xs[0] {\n		warmer++\n	}\n}\nfmt.Println(warmer)', line: 4, fix: '	if xs[i] > xs[i-1] {', why: 'Every day is compared with the first one. The day before it is at place `i - 1`.' },
    blank: { code: 'os.WriteFile("list.txt", []byte("{=text}"), 0o644)\n\nf, _ := os.Open("list.txt")\ndefer f.Close()\nnumber := 0\nsc := bufio.NewScanner(f)\nfor sc.Scan() {\n	number++\n	if sc.Text() == "" {\n		continue\n	}\n	fmt.Print(number, " ")\n}' },
    refuse: { top: 'var balance = {=b}\n\nfunc take(n int) error {\n	if n > balance {\n		return errors.New("refused")\n	}\n	balance -= n\n	return nil\n}', code: 'if err := take(-5); err != nil {\n	fmt.Print(err, " ")\n}\nfmt.Println(balance)', line: 4, fix: '	if n <= 0 || n > balance {', why: '−5 is not more than the balance, so it gets through. Taking −5 away even adds 5.' },
    missing: { code: 'os.WriteFile("best.txt", []byte("70"), 0o644)\n\nbest := 5\nif data, err := os.ReadFile("{=f}"); err == nil {\n	fmt.Sscan(string(data), &best)\n}\nfmt.Println(best)' },
    hidden: { code: 'words := []string{"{=a}", "x", "{=b}"}\ntotal := 0\nfor _, word := range words {\n	n, _ := strconv.Atoi(word)\n	total += n\n}\nfmt.Println(total / len(words))' },
  },
}
export default pack
