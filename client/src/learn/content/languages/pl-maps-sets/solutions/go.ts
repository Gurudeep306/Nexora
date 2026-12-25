import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main } from '../in/go'

const solutions: PackSolutions = {
  'phone-book': main(prog`
	var n int
	fmt.Scan(&n)
	book := map[string]int{}
	var name string
	for i := 0; i < n; i++ {
		var number int
		fmt.Scan(&name, &number)
		book[name] = number
	}
	fmt.Scan(&name)
	if number, ok := book[name]; ok {
		fmt.Println(number)
	} else {
		fmt.Println("none")
	}
`),
  'no-repeats': main(prog`
	seen := map[int]bool{}
	var x int
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		if !seen[x] {
			fmt.Println(x)
			seen[x] = true
		}
	}
`),
  anagram: main(prog`
	var a, b string
	fmt.Scan(&a, &b)
	count := map[rune]int{}
	for _, c := range a {
		count[c]++
	}
	for _, c := range b {
		count[c]--
	}
	answer := "yes"
	for _, n := range count {
		if n != 0 {
			answer = "no"
		}
	}
	fmt.Println(answer)
`),
  'word-count': main(
    prog`
	count := map[string]int{}
	words := []string{}
	var w string
	for {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		if count[w] == 0 {
			words = append(words, w)
		}
		count[w]++
	}
	slices.Sort(words)
	for _, w := range words {
		fmt.Println(w, count[w])
	}
`,
    'slices',
  ),
  walk: main(prog`
	var moves string
	fmt.Scan(&moves)
	at := [2]int{0, 0}
	seen := map[[2]int]bool{at: true}
	for _, m := range moves {
		switch m {
		case 'L':
			at[0]--
		case 'R':
			at[0]++
		case 'U':
			at[1]++
		case 'D':
			at[1]--
		}
		seen[at] = true
	}
	fmt.Println(len(seen))
`),
}
export default solutions
