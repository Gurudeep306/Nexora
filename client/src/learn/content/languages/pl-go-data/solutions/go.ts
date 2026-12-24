import { goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'
import { BT } from '../../prog'

const solutions: PackSolutions = {
  'find-lines': goMain(['bufio', 'os', 'strings'], `	in := bufio.NewScanner(os.Stdin)
	n := 0
	for in.Scan() {
		n++
		if strings.Contains(in.Text(), "go") {
			fmt.Printf("%d: %s\\n", n, in.Text())
		}
	}
`),
  rows: goMain(['bufio', 'os'], `	n := 0
	fmt.Scan(&n)
	w := bufio.NewWriter(os.Stdout)
	for i := 1; i <= n; i++ {
		fmt.Fprint(w, i, " ")
		if i%5 == 0 || i == n {
			fmt.Fprintln(w)
		}
	}
	w.Flush()
`),
  days: goMain(['time'], `	from, to := "", ""
	fmt.Scan(&from, &to)
	a, _ := time.Parse("2006-01-02", from)
	b, _ := time.Parse("2006-01-02", to)
	fmt.Println(b.Sub(a).Hours() / 24)
`),
  scores: goMain(['encoding/json'], `	players := []player{}
	for {
		var p player
		if _, err := fmt.Scan(&p.Name, &p.Points); err != nil {
			break
		}
		players = append(players, p)
	}
	data, _ := json.Marshal(players)
	fmt.Println(string(data))
`, `type player struct {
	Name   string ${BT}json:"name"${BT}
	Points int    ${BT}json:"points"${BT}
}`),
  orders: goMain(['bufio', 'encoding/json', 'os'], `	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		o := order{Count: 1}
		if err := json.Unmarshal(in.Bytes(), &o); err != nil {
			fmt.Println("bad line")
			continue
		}
		fmt.Println(o.Item, o.Price*o.Count)
	}
`, `type order struct {
	Item  string
	Price int
	Count int
}`),
}
export default solutions
