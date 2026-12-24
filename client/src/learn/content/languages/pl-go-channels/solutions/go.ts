import { GO_NUMS, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  'even-odd': goMain([], `${GO_NUMS}	evens, odds := make(chan int), make(chan int)
	go func() {
		sum := 0
		for _, x := range xs {
			if x%2 == 0 {
				sum += x
			}
		}
		evens <- sum
	}()
	go func() {
		sum := 0
		for _, x := range xs {
			if x%2 != 0 {
				sum += x
			}
		}
		odds <- sum
	}()
	fmt.Println("even", <-evens)
	fmt.Println("odd", <-odds)
`),
  'last-k': goMain([], `	k := 0
	fmt.Scan(&k)
${GO_NUMS}	ch := make(chan int, k)
	for _, x := range xs {
		if len(ch) == cap(ch) {
			<-ch
		}
		ch <- x
	}
	for len(ch) > 0 {
		fmt.Println(<-ch)
	}
`),
  pipeline: goMain([], `${GO_NUMS}	for v := range double(positive(source(xs))) {
		fmt.Println(v)
	}
`, `func source(xs []int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, x := range xs {
			out <- x
		}
	}()
	return out
}

func positive(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for x := range in {
			if x > 0 {
				out <- x
			}
		}
	}()
	return out
}

func double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for x := range in {
			out <- 2 * x
		}
	}()
	return out
}`),
  pool: goMain(['sync', 'time'], `	k := 0
	fmt.Scan(&k)
${GO_NUMS}	out := make([]int, len(xs))
	jobs := make(chan int)
	var wg sync.WaitGroup
	for range k {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range jobs {
				out[i] = slow(xs[i])
			}
		}()
	}
	for i := range xs {
		jobs <- i
	}
	close(jobs)
	wg.Wait()
	fmt.Println(out)
`, `// slow gives the square of n. The larger n is, the sooner.
func slow(n int) int {
	time.Sleep(time.Duration(150-30*n) * time.Millisecond)
	return n * n
}`),
}
export default solutions
