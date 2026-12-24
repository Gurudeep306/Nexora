import { GO_NUMS, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const TICKS = `func ticks(n int) time.Duration {
	return time.Duration(n) * 20 * time.Millisecond
}`

const solutions: PackSolutions = {
  fastest: goMain(['time'], `	var left, right, limit int
	fmt.Scan(&left, &right, &limit)
	select {
	case a := <-server("left", left):
		fmt.Println(a)
	case a := <-server("right", right):
		fmt.Println(a)
	case <-time.After(ticks(limit)):
		fmt.Println("too late")
	}
`, `${TICKS}

func server(name string, n int) <-chan string {
	ch := make(chan string, 1)
	go func() {
		time.Sleep(ticks(n))
		ch <- name
	}()
	return ch
}`),
  kitchen: goMain(['context', 'time'], `	limit := 0
	fmt.Scan(&limit)
${GO_NUMS}	ctx, cancel := context.WithTimeout(context.Background(), ticks(limit))
	defer cancel()
	for i, x := range xs {
		select {
		case <-time.After(ticks(x)):
			fmt.Println(x)
		case <-ctx.Done():
			fmt.Printf("stopped, %d left\\n", len(xs)-i)
			return
		}
	}
	fmt.Println("all done")
`, TICKS),
  accounts: goMain(['maps', 'slices', 'sync', 'time'], `	sums := map[string]int{}
	var mu sync.Mutex
	var wg sync.WaitGroup
	for {
		name, n := "", 0
		if _, err := fmt.Scan(&name, &n); err != nil {
			break
		}
		wg.Add(1)
		go func() {
			defer wg.Done()
			ok := check(n)
			mu.Lock()
			defer mu.Unlock()
			sums[name] += ok
		}()
	}
	wg.Wait()
	for _, name := range slices.Sorted(maps.Keys(sums)) {
		fmt.Println(name, sums[name])
	}
`, `// check takes a while and gives the amount back.
func check(n int) int {
	time.Sleep(20 * time.Millisecond)
	return n
}`),
  memo: goMain(['sync', 'sync/atomic', 'time'], `${GO_NUMS}	out := make([]int, len(xs))
	square := map[int]func() int{}
	for _, x := range xs {
		if square[x] == nil {
			square[x] = sync.OnceValue(func() int { return slow(x) })
		}
	}
	var wg sync.WaitGroup
	for i, x := range xs {
		wg.Add(1)
		go func() {
			defer wg.Done()
			out[i] = square[x]()
		}()
	}
	wg.Wait()
	fmt.Println(out)
	fmt.Println("calls", calls.Load())
`, `var calls atomic.Int64

func slow(x int) int {
	calls.Add(1)
	time.Sleep(20 * time.Millisecond)
	return x * x
}`),
}
export default solutions
