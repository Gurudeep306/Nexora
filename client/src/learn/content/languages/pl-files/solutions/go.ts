import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  save: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	var count int
	fmt.Scan(&count)

	f, err := os.Create("list.txt")
	if err != nil {
		panic(err)
	}
	for i := 0; i < count; i++ {
		var word string
		fmt.Scan(&word)
		fmt.Fprintln(f, word)
	}
	f.Close()

	f, err = os.Open("list.txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	for number := 1; sc.Scan(); number++ {
		fmt.Println(number, sc.Text())
	}
}
`,
  total: prog`
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
)

func main() {
	text, _ := io.ReadAll(os.Stdin)
	os.WriteFile("prices.txt", text, 0o644)

	f, err := os.Open("prices.txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()

	items, total := 0, 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		line := sc.Text()
		if line == "" {
			continue
		}
		var name string
		var price int
		fmt.Sscan(line, &name, &price)
		items++
		total += price
	}
	fmt.Println(items, total)
}
`,
  sum: prog`
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
	"strconv"
)

func closeFile(f *os.File) {
	f.Close()
	fmt.Println("closed")
}

func totalOf(f *os.File) (int, error) {
	total := 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		n, err := strconv.Atoi(sc.Text())
		if err != nil {
			return 0, err
		}
		total += n
	}
	return total, nil
}

func main() {
	text, _ := io.ReadAll(os.Stdin)
	os.WriteFile("marks.txt", text, 0o644)

	f, err := os.Open("marks.txt")
	if err != nil {
		panic(err)
	}
	defer closeFile(f)
	total, err := totalOf(f)
	if err != nil {
		fmt.Println("bad line")
		return
	}
	fmt.Println(total)
}
`,
  best: prog`
package main

import (
	"fmt"
	"os"
)

func main() {
	var old string // "none", or what best.txt holds
	var score int
	fmt.Scan(&old, &score)
	if old == "none" {
		os.Remove("best.txt")
	} else {
		os.WriteFile("best.txt", []byte(old+"\n"), 0o644)
	}

	best := -1 // lower than any score
	if data, err := os.ReadFile("best.txt"); err == nil {
		fmt.Sscan(string(data), &best)
	}
	if score > best {
		os.WriteFile("best.txt", []byte(fmt.Sprintln(score)), 0o644)
	}

	data, err := os.ReadFile("best.txt")
	if err != nil {
		data = []byte("no file\n")
	}
	fmt.Print(string(data))
}
`,
}
export default solutions
