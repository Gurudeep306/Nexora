import { GO_WORDS, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  areas: goMain([], `	shapes := []shape{}
	for {
		kind := ""
		if _, err := fmt.Scan(&kind); err != nil {
			break
		}
		if kind == "square" {
			var q square
			fmt.Scan(&q.side)
			shapes = append(shapes, q)
		} else {
			var r rect
			fmt.Scan(&r.w, &r.h)
			shapes = append(shapes, r)
		}
	}
	sum := 0
	for _, s := range shapes {
		sum += s.area()
	}
	fmt.Println(sum)
`, `type shape interface{ area() int }

type square struct{ side int }

func (q square) area() int { return q.side * q.side }

type rect struct{ w, h int }

func (r rect) area() int { return r.w * r.h }`),
  discounts: goMain([], `	p, kind, n := 0, "", 0
	fmt.Scan(&p)
	ds := []discount{}
	for {
		if _, err := fmt.Scan(&kind, &n); err != nil {
			break
		}
		if kind == "minus" {
			ds = append(ds, minus(n))
		} else {
			ds = append(ds, percent(n))
		}
	}
	for _, d := range ds {
		p = d.apply(p)
	}
	fmt.Println(p)
`, `type discount interface{ apply(p int) int }

type minus int

func (m minus) apply(p int) int { return max(p-int(m), 0) }

type percent int

func (c percent) apply(p int) int { return p - p*int(c)/100 }`),
  ages: goMain(['errors'], `	for age := 0; ; {
		if _, err := fmt.Scan(&age); err != nil {
			break
		}
		if err := check(age); err != nil {
			fmt.Println(err)
		} else {
			fmt.Println("ok")
		}
	}
`, `type tooYoung struct{ years int }

func (t tooYoung) Error() string {
	return fmt.Sprintf("wait %d years", t.years)
}

func check(age int) error {
	if age < 18 {
		return tooYoung{18 - age}
	}
	if age > 120 {
		return errors.New("not possible")
	}
	return nil
}`),
  kinds: goMain(['bufio', 'encoding/json', 'os'], `	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		var v any
		json.Unmarshal(in.Bytes(), &v)
		switch x := v.(type) {
		case float64:
			fmt.Println("number")
		case string:
			fmt.Println("text")
		case []any:
			fmt.Println("list of", len(x))
		default:
			fmt.Println("other")
		}
	}
`),
  'long-words': goMain(['strings'], `${GO_WORDS}	if err := check(ws); err != nil {
		fmt.Println(err)
	} else {
		fmt.Println("all fine")
	}
`, `type longWords []string

func (l longWords) Error() string {
	return "too long: " + strings.Join(l, ", ")
}

func check(words []string) error {
	var bad longWords
	for _, w := range words {
		if len(w) > 5 {
			bad = append(bad, w)
		}
	}
	if len(bad) == 0 {
		return nil
	}
	return bad
}`),
}
export default solutions
