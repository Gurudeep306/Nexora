import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, read, readTwo } from '../in/go'

const solutions: PackSolutions = {
  'every-start': main(
    readTwo +
      prog`
	found := false
	for i := 0; i+len(w) <= len(text); i++ {
		if text[i:i+len(w)] == w {
			fmt.Println(i)
			found = true
		}
	}
	if !found {
		fmt.Println("none")
	}
`,
    'bufio',
    'os',
  ),
  'after-at': main(
    read +
      prog`
	at := strings.Index(s, "@")
	if at == -1 {
		fmt.Println("none")
	} else {
		fmt.Println(s[at+1:])
	}
`,
    'bufio',
    'os',
    'strings',
  ),
  'sum-fields': main(
    read +
      prog`
	total := 0
	for _, field := range strings.Split(s, ",") {
		if n, err := strconv.Atoi(field); err == nil {
			total += n
		}
	}
	fmt.Println(total)
`,
    'bufio',
    'os',
    'strconv',
    'strings',
  ),
  squeeze: main(
    read +
      prog`
	var out strings.Builder
	for i := 0; i < len(s); i++ {
		if i == 0 || s[i] != s[i-1] {
			out.WriteByte(s[i])
		}
	}
	fmt.Println(out.String())
`,
    'bufio',
    'os',
    'strings',
  ),
  double: main(
    read +
      prog`
	n, err := strconv.Atoi(s)
	if err != nil {
		fmt.Println("bad")
	} else {
		fmt.Println(n * 2)
	}
`,
    'bufio',
    'os',
    'strconv',
  ),
}
export default solutions
