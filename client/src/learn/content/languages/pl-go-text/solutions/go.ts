import { goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  mask: goMain(['strings'], `	s := ""
	fmt.Scan(&s)
	r := []rune(s)
	n := len(r) - 2
	fmt.Println(strings.Repeat("*", n) + string(r[n:]))
`),
  settings: goMain(['bufio', 'os', 'strings'], `	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		k, v, ok := strings.Cut(in.Text(), "=")
		if !ok {
			continue
		}
		fmt.Println(strings.TrimSpace(k) + ":" + strings.TrimSpace(v))
	}
`),
  bases: goMain(['strconv'], `	w := ""
	for {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		n, err := strconv.ParseInt(w, 2, 64)
		if err != nil {
			fmt.Println("no")
			continue
		}
		fmt.Println(n, strconv.FormatInt(n, 16))
	}
`),
  table: goMain([], `	name, price := "", 0.0
	for {
		if _, err := fmt.Scan(&name, &price); err != nil {
			break
		}
		fmt.Printf("%-8s%7.2f\\n", name, price)
	}
`),
}
export default solutions
