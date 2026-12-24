import { GO_NUMS, goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  'sleep-sort': goMain(['sync', 'time'], `	var wg sync.WaitGroup
${GO_NUMS}	for _, n := range xs {
		wg.Add(1)
		go func() {
			defer wg.Done()
			time.Sleep(time.Duration(n) * 20 * time.Millisecond)
			fmt.Println(n)
		}()
	}
	wg.Wait()
`),
  schedule: goMain(['slices'], `	p := 0
	fmt.Scan(&p)
${GO_NUMS}	free := make([]int, p)
	for _, x := range xs {
		next := slices.Index(free, slices.Min(free))
		free[next] += x
	}
	fmt.Println(slices.Max(free))
`),
  'count-words': goMain(['bufio', 'os', 'strings', 'sync', 'sync/atomic'], `	in := bufio.NewScanner(os.Stdin)
	var total atomic.Int64
	var wg sync.WaitGroup
	for in.Scan() {
		line := in.Text()
		wg.Add(1)
		go func() {
			defer wg.Done()
			total.Add(int64(len(strings.Fields(line))))
		}()
	}
	wg.Wait()
	fmt.Println(total.Load())
`),
  parts: goMain(['slices', 'sync'], `	k := 0
	fmt.Scan(&k)
${GO_NUMS}	pieces := slices.Collect(slices.Chunk(xs, k))
	sums := make([]int, len(pieces))
	var wg sync.WaitGroup
	for i, p := range pieces {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for _, x := range p {
				sums[i] += x
			}
		}()
	}
	wg.Wait()
	total := 0
	for _, s := range sums {
		total += s
	}
	fmt.Println(sums)
	fmt.Println(total)
`),
}
export default solutions
