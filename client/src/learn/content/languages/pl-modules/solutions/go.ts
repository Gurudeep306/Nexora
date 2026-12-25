import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  bulk: prog`
package main

import "fmt"

// ---- prices ----
func total(price, quantity int) int {
	amount := price * quantity
	if quantity >= 5 {
		amount -= 10
	}
	return amount
}

// ---- main ----
func main() {
	var price, quantity int
	fmt.Scan(&price, &quantity)
	fmt.Println(total(price, quantity))
}
`,
  wallet: prog`
package main

import "fmt"

// ---- the module ----
var balance = 100

func take(amount int) int {
	if amount > balance {
		return -1
	}
	balance -= amount
	return balance
}

// ---- main ----
func main() {
	var amount int
	for {
		if _, err := fmt.Scan(&amount); err != nil {
			break
		}
		fmt.Println(take(amount))
	}
}
`,
  once: prog`
package main

import "fmt"

func main() {
	loaded := map[string]bool{}
	var name string
	for {
		if _, err := fmt.Scan(&name); err != nil {
			break
		}
		if loaded[name] {
			fmt.Println("keep", name)
		} else {
			fmt.Println("load", name)
			loaded[name] = true
		}
	}
}
`,
  pairs: prog`
package main

import "fmt"

func main() {
	pairs := [][2]string{}
	var user, used string
	for {
		if _, err := fmt.Scan(&user, &used); err != nil {
			break
		}
		pairs = append(pairs, [2]string{user, used})
	}

	answer := "fine"
	for _, a := range pairs {
		for _, b := range pairs {
			if a[0] == b[1] && a[1] == b[0] {
				answer = "circle"
			}
		}
	}
	fmt.Println(answer)
}
`,
}
export default solutions
