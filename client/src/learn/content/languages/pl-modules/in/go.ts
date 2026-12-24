import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Modules in Go: a folder is a package. Outputs and messages are recorded from real runs. */
const MOD = 'module shop\n\ngo 1.22\n'
const PRICES = prog`
package prices

func tax(amount int) int {
	return amount * 5 / 100
}

// Total is the price of all pieces, with tax.
func Total(price, quantity int) int {
	amount := price * quantity
	return amount + tax(amount)
}
`
const report = (path: string, word: string) => prog`
package report

import (
	"fmt"

	"${path}"
)

// Show prints what there is to pay.
func Show(price, quantity int) {
	fmt.Println("${word}", prices.Total(price, quantity))
}
`

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-mod-split': {
      code: prog`
// main.go, all in one file    @start
func tax(amount int) int {
	return amount * 5 / 100
}
func Total(price, n int) int {
	amount := price * n
	return amount + tax(amount)
}
func Show(amount int) {
	fmt.Println("to pay:", amount)
}
func main() {
	amount := Total({=price}, 3)
	Show(amount)
}
@@ total
// main.go
import "shop/prices"                 // @join
import "shop/report"
amount := prices.Total({=price}, 3)  // @call
report.Show(amount)                  // @print

// prices/prices.go
func Total(price, n int) int {       // @total
	amount := price * n
	return amount + tax(amount)         // @add
}
func tax(amount int) int {           // @tax
	return amount * 5 / 100             // @later
}

// report/report.go
func Show(amount int) {              // @show
	fmt.Println("to pay:", amount)
}
`,
      words: { main: 'main.go', prices: 'prices/prices.go', report: 'report/report.go', start: 'main', total: 'Total', show: 'Show' },
    },
    'pl-mod-door': {
      code: prog`
// prices/prices.go                     @start
func tax(amount int) int {           // @inner
	return amount * 5 / 100
}
func Total(amount int) int {
	return amount + tax(amount)
}

// main.go
import "shop/prices"                 // @open
fmt.Println(prices.Total({=price}))  // @back
fmt.Println(prices.tax({=price}))    // @closed
@@ free
// prices/prices.go
func vat(amount int) int {  // @free
	return amount * 5 / 100
}
func Total(amount int) int {
	return amount + vat(amount)
}

// main.go
import "shop/prices"
fmt.Println(prices.Total({=price}))
`,
      words: { main: 'main.go', prices: 'prices/prices.go', start: 'main', total: 'Total', tax: 'tax', newTax: 'vat' },
    },
    'pl-mod-build': {
      code: prog`
// two packages: main and prices     @start
go build                          // @two,one,join

// prices.go was changed             @change
go build                          // @again
./shop                            // @done
`,
      words: { main: 'main.go', prices: 'prices.go', mainOut: 'package main', pricesOut: 'package prices', exe: 'shop', total: 'Total', hole: 'The compiler knows what prices offers.', join: 'The linker joins the packages into one program.', again: 'prices, then main, because main uses it. The rest is cached.' },
    },
    'pl-mod-circle': {
      code: prog`
// main.go
import "shop/cart"    // @start

// cart/cart.go
import "shop/offers"  // @there
func Price() int { return 200 }
func Pay() int {
	return Price() -
		offers.Offer()
}
@@ back
// offers/offers.go
import "shop/cart"               // @back,stuck
func Offer() int {
	return cart.Price() / 10
}

// cart/cart.go
func Price() int { return 200 }  // @look
@@ move
// prices/prices.go
func Price() int { return 200 }  // @move,done

// cart/cart.go
import "shop/offers"
import "shop/prices"
func Pay() int {
	return prices.Price() -
		offers.Offer()
}

// offers/offers.go
import "shop/prices"
func Offer() int {
	return prices.Price() / 10
}
`,
      words: { main: 'main.go', cart: 'cart/cart.go', offers: 'offers/offers.go', prices: 'prices/prices.go', sum: 'Pay', offer: 'Offer', price: 'Price', stuck: 'Each waits for the other. Go refuses: import cycle not allowed.' },
    },
  },
  syntax: {
    import: [
      ['import', 'use another package in this file'],
      ' ',
      ['"shop/', 'the name of your project, from go.mod'],
      ['prices"', 'the folder prices: every .go file in it'],
      '\n\n',
      ['prices.', 'the package name comes before each use'],
      ['Total(40, 3)', 'and then the function'],
    ],
    public: [
      'func ',
      ['Total', 'capital first letter: every package may use it'],
      '(amount int) int {\n    return amount + tax(amount)\n}\n\nfunc ',
      ['tax', 'small first letter: only this package can use it'],
      '(amount int) int {\n    return amount * 5 / 100\n}',
    ],
    tie: [
      ['package prices', 'first line: all files of a folder say the same'],
      '\n\n',
      ['import "fmt"', 'then what this file uses, and nothing more'],
      '\n\n',
      ['func Total(…) int { … }', 'then the code, in any order'],
    ],
    folder: [
      'import ',
      ['"shop', 'the module: its name is in go.mod'],
      ['/store', 'a folder in the project'],
      ['/prices"', 'the folder with the package; never a file name'],
    ],
  },
  bridge: {
    import: {
      code: 'import "shop/prices"\nimport "math"\n\nfmt.Println(prices.Total(40, 3))',
      rows: {
        one: { code: 'import "shop/prices"', look: 'import ""' },
        ready: { code: 'import "math"', look: 'import ""' },
        call: { code: 'prices.Total(40, 3)', look: 'Name.f()' },
        unused: { code: 'refused: "imported and not used"', look: 'refused' },
      },
    },
    public: {
      code: 'func Total(amount int) int {\n    return amount + tax(amount)\n}\n\nfunc tax(amount int) int {\n    return amount * 5 / 100\n}',
      rows: {
        open: { code: 'func Total(…)', look: 'Capital' },
        closed: { code: 'func tax(…)', look: 'small' },
        nothing: { code: 'the first letter decides', look: 'letter' },
        breach: { code: 'refused', look: 'refused' },
      },
    },
    build: {
      code: 'go run .',
      rows: {
        run: { code: 'go run .', look: 'go run' },
        unit: { code: 'one package (a folder)', look: 'folder' },
        late: { code: 'when compiling', look: 'compile' },
      },
    },
    outside: {
      code: '// go.mod\nmodule shop\n\ngo 1.22\n\nrequire github.com/google/uuid v1.6.0',
      rows: {
        list: { code: 'go.mod', look: 'go.mod' },
        get: { code: 'go get github.com/google/uuid', look: 'go get' },
        shelf: { code: 'the address in its name', look: 'address', note: 'No central shop: the import says where the code lives.' },
        tests: { code: 'prices_test.go, beside prices.go', look: '_test' },
      },
    },
  },
  labs: {
    ready: {
      code: prog`
package main

import (
	"fmt"
	"math" // a ready-made package
)

func main() {
	far := math.Hypot(3, 4)
	fmt.Println("distance", far)
}
`,
      out: 'distance 5\n',
    },
    ids: {
      code: prog`
package main

import "fmt"

// ---- the module: one counter, one function ----
var last = 0

func nextID() int {
	last++
	return last
}

// ---- main ----
func main() {
	fmt.Println("order", nextID())
	fmt.Println("user", nextID())
	fmt.Println("order", nextID())
}
`,
      out: 'order 1\nuser 2\norder 3\n',
    },
    before: {
      code: prog`
package main

import "fmt"

func main() {
	fmt.Println("main starts")
}

func init() { // a name with a special meaning
	fmt.Println("ready")
}
`,
      out: 'ready\nmain starts\n',
      ask: { why: 'Every `init` function runs before main, first in the imported packages, then here. Its place in the file does not matter.' },
    },
    users: {
      code: prog`
package main

import "fmt"

func main() {
	uses := [][2]string{
		{"main", "cart"},
		{"cart", "offers"},
		{"cart", "prices"},
		{"offers", "prices"},
	}
	changed := "prices"
	for _, pair := range uses {
		if pair[1] == changed {
			fmt.Println(pair[0])
		}
	}
}
`,
      out: 'cart\noffers\n',
    },
  },
  breaks: {
    missing: {
      code: prog`
package main

import "fmt"

func main() {
	far := math.Hypot(3, 4)
	fmt.Println("distance", far)
}
`,
      line: [6, 3],
      kind: 'compile',
      shows: './main.go:6:9: undefined: math\n',
      match: 'undefined: math',
      why: 'math is a package, and this file imports only fmt. Go wants every package named at the top.',
      fix: prog`
package main

import (
	"fmt"
	"math"
)

func main() {
	far := math.Hypot(3, 4)
	fmt.Println("distance", far)
}
`,
      out: 'distance 5\n',
    },
  },
  projects: {
    shop: {
      files: [
        {
          name: 'main.go',
          code: prog`
package main

import (
	"fmt"

	"shop/prices"
)

func main() {
	fmt.Println("to pay:", prices.Total(40, 3))
}
`,
        },
        { name: 'prices/prices.go', code: PRICES },
        { name: 'go.mod', code: MOD },
      ],
      run: [{ cmd: 'go run .', out: 'to pay: 126\n' }],
    },
    closed: {
      files: [
        {
          name: 'main.go',
          code: prog`
package main

import (
	"fmt"

	"shop/prices"
)

func main() {
	fmt.Println(prices.tax(200))
}
`,
        },
        { name: 'prices/prices.go', code: PRICES },
        { name: 'go.mod', code: MOD },
      ],
      run: [{ cmd: 'go run .', fails: true, out: '# shop\n./main.go:10:21: name tax not exported by package prices\n' }],
    },
    twice: {
      files: [
        {
          name: 'main.go',
          code: prog`
package main

import (
	"fmt"

	"shop/prices"
	"shop/report"
)

func main() {
	fmt.Println("one:", prices.Total(40, 1))
	report.Show(40, 3)
}
`,
        },
        { name: 'report/report.go', code: report('shop/prices', 'all:') },
        { name: 'prices/prices.go', code: PRICES.replace('package prices\n', 'package prices\n\nimport "fmt"\n\nfunc init() {\n\tfmt.Println("prices ready")\n}\n') },
        { name: 'go.mod', code: MOD },
      ],
      run: [{ cmd: 'go run .', out: 'prices ready\none: 42\nall: 126\n' }],
    },
    circle: {
      files: [
        { name: 'main.go', code: 'package main\n\nimport (\n\t"fmt"\n\n\t"shop/cart"\n)\n\nfunc main() {\n\tfmt.Println(cart.Pay())\n}\n' },
        {
          name: 'cart/cart.go',
          code: prog`
package cart

import "shop/offers"

func Price() int { return 200 }

func Pay() int { return Price() - offers.Offer() }
`,
        },
        {
          name: 'offers/offers.go',
          code: prog`
package offers

import "shop/cart"

func Offer() int { return cart.Price() / 10 }
`,
        },
        { name: 'go.mod', code: MOD },
      ],
      run: [{ cmd: 'go run .', fails: true, out: 'package shop\n\timports shop/cart…\n\timports shop/offers…\n\timports shop/cart…: import cycle not allowed\n' }],
    },
    folders: {
      files: [
        { name: 'main.go', code: 'package main\n\nimport "shop/store/report"\n\nfunc main() {\n\treport.Show(40, 3)\n}\n' },
        { name: 'store/prices/prices.go', code: PRICES },
        { name: 'store/report/report.go', code: report('shop/store/prices', 'to pay:') },
        { name: 'go.mod', code: MOD },
      ],
      run: [{ cmd: 'go run .', out: 'to pay: 126\n' }],
    },
  },
  arrange: {
    first: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfiles := []string{"cart", "main", "prices"}\n\tused := []string{"cart", "prices", "prices"}',
      lines: ['\tfor _, f := range files {', '\t\tfound := {{false|true}}', '\t\tfor _, u := range used {', '\t\t\tif u == f {', '\t\t\t\tfound = true', '\t\t\t}', '\t\t}', '\t\tif {{!found|found}} {', '\t\t\tfmt.Println(f)'],
      after: '\t\t}\n\t}\n}',
      free: [[5, 6]],
      out: 'main\n',
    },
    rebuild: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ttimes := []int{5, 9, 8, 7}\n\tbuilt := []int{6, 8, 4, 7}',
      lines: ['\tcount := {{0|1}}', '\tfor i := range times {', '\t\tif times[i] {{>|>=|<}} built[i] {', '\t\t\tcount++', '\t\t}'],
      after: '\t}\n\tfmt.Println(count)\n}',
      out: '2\n',
    },
  },
  makes: {
    bulk: { starter: 'package main\n\nimport "fmt"\n\n// ---- prices ----\nfunc total(price, quantity int) int {\n\treturn 0 // your code here\n}\n\n// ---- main ----\nfunc main() {\n\tvar price, quantity int\n\tfmt.Scan(&price, &quantity)\n\tfmt.Println(total(price, quantity))\n}\n', idiom: 'Go programmers return early and avoid `else`. The small first letter keeps `total` inside its package.' },
    wallet: { starter: 'package main\n\nimport "fmt"\n\n// ---- the module ----\nvar balance = 100\n\nfunc take(amount int) int {\n\treturn balance // your code here\n}\n\n// ---- main ----\nfunc main() {\n\tvar amount int\n\tfor {\n\t\tif _, err := fmt.Scan(&amount); err != nil {\n\t\t\tbreak\n\t\t}\n\t\tfmt.Println(take(amount))\n\t}\n}\n', idiom: 'A Go function would return two values here: the balance, and an `error` when there is not enough.' },
    once: { starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tloaded := map[string]bool{}\n\tvar name string\n\tfor {\n\t\tif _, err := fmt.Scan(&name); err != nil {\n\t\t\tbreak\n\t\t}\n\t\tloaded[name] = true\n\t\t// your code here\n\t}\n}\n', idiom: 'A `map[string]bool` as a set is the usual way: a name that is not there reads as false.' },
    pairs: { starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tpairs := [][2]string{}\n\tvar user, used string\n\tfor {\n\t\tif _, err := fmt.Scan(&user, &used); err != nil {\n\t\t\tbreak\n\t\t}\n\t\tpairs = append(pairs, [2]string{user, used})\n\t}\n\n\t// your code here\n}\n', idiom: 'As soon as a circle is found, Go programmers return from a small function instead of setting a variable.' },
  },
  questions: {
    'md-names-default': { prompt: 'You write a helper called `tax` in the package prices. Which files can use it?', options: ['Any file of the project', 'Only files of the same package', 'No other file'], answer: 1, miss: ['That needs a capital first letter: `Tax`.', '', 'Files of the same package can use it.'], explain: 'The small first letter closes it to other packages. Files in the same folder are the same package, so they can use it.' },
    'md-build-late': { explain: 'The Go compiler checks every name, whether its line ever runs or not.' },
    'md-build-once': { explain: 'A package is set up once, before main, however many others import it. Its `init` runs then.' },
    'md-build-link': { code: 'main.go:3:8: package shop/prices is not in std', explain: 'Go looked for a folder called prices in your module, and then among its own packages. It was in neither.' },
    'md-lay-list': { options: ['go.mod', 'main.go', 'README.md', '.gitignore'], explain: 'go.mod names the module and the exact version of every package it uses.' },
  },
}
export default pack
