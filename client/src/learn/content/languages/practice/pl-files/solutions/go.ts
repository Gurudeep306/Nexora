import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'on-top': prog`
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
	"strings"
)

func main() {
	// This part reads the new message, and puts the rest into news.txt.
	in := bufio.NewReader(os.Stdin)
	fresh, _ := in.ReadString('\n')
	rest, _ := io.ReadAll(in)
	os.WriteFile("news.txt", rest, 0o644)

	old, err := os.ReadFile("news.txt")
	if err != nil {
		panic(err)
	}
	os.WriteFile("news.txt", []byte(fresh+string(old)), 0o644)

	// This part prints the file, with line numbers.
	data, _ := os.ReadFile("news.txt")
	for i, line := range strings.Split(strings.TrimSpace(string(data)), "\n") {
		fmt.Println(i+1, line)
	}
}
`,
  settings: prog`
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
	"strings"
)

func main() {
	// This part reads the name, and puts the rest into settings.txt.
	in := bufio.NewReader(os.Stdin)
	name, _ := in.ReadString('\n')
	name = strings.TrimSpace(name)
	rest, _ := io.ReadAll(in)
	os.WriteFile("settings.txt", rest, 0o644)

	value := "not set"
	f, err := os.Open("settings.txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		after, found := strings.CutPrefix(sc.Text(), name+"=")
		if found {
			value = after
		}
	}
	fmt.Println(value)
}
`,
  unpaid: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

// readLines gives the lines of a file as a list.
func readLines(path string) []string {
	data, err := os.ReadFile(path)
	if err != nil {
		panic(err)
	}
	return strings.Fields(string(data))
}

func main() {
	// This part puts the words of each input line into a file, one on each line.
	in := bufio.NewScanner(os.Stdin)
	for _, path := range []string{"class.txt", "paid.txt"} {
		in.Scan()
		os.WriteFile(path, []byte(strings.ReplaceAll(in.Text(), " ", "\n")+"\n"), 0o644)
	}

	paid := map[string]bool{}
	for _, name := range readLines("paid.txt") {
		paid[name] = true
	}

	missing := 0
	for _, name := range readLines("class.txt") {
		if !paid[name] {
			fmt.Println(name)
			missing++
		}
	}
	if missing == 0 {
		fmt.Println("all paid")
	}
}
`,
  chat: prog`
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
	"strings"
)

func main() {
	// This part puts the input into chat.txt.
	input, _ := io.ReadAll(os.Stdin)
	os.WriteFile("chat.txt", input, 0o644)

	best := "nobody"
	most := 0
	f, err := os.Open("chat.txt")
	if err != nil {
		panic(err)
	}
	defer f.Close()
	name := ""
	count := 0
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		before, _, found := strings.Cut(sc.Text(), ": ")
		if found {
			name = before
			count = 0
		}
		count++
		if count > most {
			most = count
			best = name
		}
	}
	fmt.Println(best, most)
}
`,
}
export default solutions
