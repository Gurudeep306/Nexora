import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'price-tag': prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	item := in.Text()

	in.Scan()
	price := in.Text()
	fmt.Printf("%s costs %s rupees\n", item, price)
}
`,
  date: prog`
package main

import "fmt"

func main() {
	var day, month, year int
	fmt.Scan(&day, &month, &year)
	fmt.Printf("%d/%d/%d\n", day, month, year)
}
`,
  plates: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	dish := in.Text()

	in.Scan()
	var price, plates float64
	fmt.Sscan(in.Text(), &price, &plates)
	fmt.Printf("%s: %.2f\n", dish, price*plates)
}
`,
  tickets: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	var tickets, price int
	fmt.Sscan(in.Text(), &tickets, &price)
	in.Scan()
	fmt.Println(in.Text())
	fmt.Printf("Total:%7d\n", tickets*price)
}
`,
}
export default solutions
