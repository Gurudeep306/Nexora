import { goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  fits: goMain([], `	var a, b rect
	fmt.Scan(&a.w, &a.h, &b.w, &b.h)
	fmt.Println(a.fits(b))
`, `type rect struct{ w, h int }

func (r rect) fits(big rect) bool {
	return r.w <= big.w && r.h <= big.h || r.w <= big.h && r.h <= big.w
}`),
  stack: goMain(['strconv'], `	var s stack
	for {
		w := ""
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		if w != "-" {
			n, _ := strconv.Atoi(w)
			s.push(n)
		} else if top, ok := s.pop(); ok {
			fmt.Println(top)
		} else {
			fmt.Println("empty")
		}
	}
`, `type stack struct {
	items []int
}

func (s *stack) push(x int) {
	s.items = append(s.items, x)
}

func (s *stack) pop() (int, bool) {
	if len(s.items) == 0 {
		return 0, false
	}
	top := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return top, true
}`),
  clock: goMain([], `	start, step := 0, 0
	fmt.Scan(&start)
	c := clock(start)
	for {
		if _, err := fmt.Scan(&step); err != nil {
			break
		}
		c = c.add(step)
		fmt.Println(c)
	}
`, `type clock int

func (c clock) add(m int) clock {
	x := int(c) + m
	return clock((x%1440 + 1440) % 1440)
}

func (c clock) String() string {
	return fmt.Sprintf("%02d:%02d", c/60, c%60)
}`),
  limits: goMain([], `	limit, w := 0, 0
	fmt.Scan(&limit)
	b := newBag(limit)
	for {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		if b.put(w) {
			fmt.Println("ok")
		} else {
			fmt.Println("too heavy")
		}
	}
	fmt.Println(b.total)
`, `type bag struct{ limit, total int }

func newBag(limit int) *bag {
	return &bag{limit: limit}
}

func (b *bag) put(w int) bool {
	if b.total+w > b.limit {
		return false
	}
	b.total += w
	return true
}`),
}
export default solutions
