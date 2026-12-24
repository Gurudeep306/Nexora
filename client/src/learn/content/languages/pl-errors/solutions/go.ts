import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  sum: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	var count int
	fmt.Scan(&count)
	total, bad := 0, 0
	for i := 0; i < count; i++ {
		var word string
		fmt.Scan(&word)
		n, err := strconv.Atoi(word)
		if err != nil {
			bad++
			continue
		}
		total += n
	}
	fmt.Println(total, bad)
}
`,
  order: prog`
package main

import (
	"errors"
	"fmt"
)

var menu = map[string]int{"tea": 20, "milk": 30}

func price(item string) (int, error) {
	p, ok := menu[item]
	if !ok {
		return 0, errors.New("not on the menu")
	}
	return p, nil
}

func total(items []string) (int, error) {
	result := 0
	for _, item := range items {
		p, err := price(item)
		if err != nil {
			return 0, err
		}
		result += p
	}
	return result, nil
}

func main() {
	var count int
	fmt.Scan(&count)
	items := make([]string, count)
	for i := range items {
		fmt.Scan(&items[i])
	}
	t, err := total(items)
	if err != nil {
		fmt.Println("no bill")
	} else {
		fmt.Println(t)
	}
}
`,
  withdraw: prog`
package main

import "fmt"

var balance = 100

func take(n int) error {
	if n <= 0 || n > balance {
		return fmt.Errorf("refused")
	}
	balance -= n
	return nil
}

func main() {
	var count, n int
	fmt.Scan(&count)
	for i := 0; i < count; i++ {
		fmt.Scan(&n)
		if err := take(n); err != nil {
			fmt.Println(err)
		} else {
			fmt.Println(balance)
		}
	}
}
`,
  average: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	var words int
	fmt.Scan(&words)
	total, count, skipped := 0, 0, 0
	for i := 0; i < words; i++ {
		var word string
		fmt.Scan(&word)
		n, err := strconv.Atoi(word)
		if err != nil {
			skipped++
			continue
		}
		total += n
		count++
	}
	if count == 0 {
		fmt.Println("no marks")
	} else {
		fmt.Println(total/count, skipped)
	}
}
`,
}
export default solutions
