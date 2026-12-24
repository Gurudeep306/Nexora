import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    'on-top': {
      starter: prog`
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

	// your code here
	fmt.Print("new: ", fresh)

	// This part prints the file, with line numbers.
	data, _ := os.ReadFile("news.txt")
	for i, line := range strings.Split(strings.TrimSpace(string(data)), "\n") {
		fmt.Println(i+1, line)
	}
}
`,
      idiom: "`ReadString('\\n')` leaves the newline in the text. That is why nothing has to be added between the two.",
    },
    settings: {
      starter: prog`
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
	// your code here
	fmt.Println(value)
}
`,
      idiom: '`CutPrefix` asks and cuts in one step. Without it: `strings.HasPrefix`, then a slice of the text.',
    },
    unpaid: {
      starter: prog`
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

	// your code here
	fmt.Println(readLines("class.txt"))
}
`,
      idiom: 'A name that is not in the map gives `false`. So `paid[name]` works as a question for everyone.',
    },
    chat: {
      starter: prog`
package main

import (
	"fmt"
	"io"
	"os"
)

func main() {
	// This part puts the input into chat.txt.
	input, _ := io.ReadAll(os.Stdin)
	os.WriteFile("chat.txt", input, 0o644)

	best := "nobody"
	most := 0
	// your code here
	fmt.Println(best, most)
}
`,
      idiom: 'The scanner keeps one line in memory at a time. So the file may be as large as it likes.',
    },
  },
}
export default pack
