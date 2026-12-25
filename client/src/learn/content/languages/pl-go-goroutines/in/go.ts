import { GO_NUMS, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Goroutines. Short sleeps make the order sure, so every output can be recorded from a real run. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-gr-start': prog`
var wg sync.WaitGroup   // @start
for i := range {=n} {
	wg.Add(1)             // @go
	go func() {           // @go
		defer wg.Done()     // @done
		work(i)             // @done
	}()
}
wg.Wait()               // @wait
fmt.Println("all done") // @after
`,
    'pl-go-gr-scheduler': prog`
for range {=n} {    // @start
	go func() {       // @start
		prepare()       // @run,next
		ask(server)     // @block
		use(answer)     // @ready
	}()
}
// 2 processors
wait()              // @after
`,
    'pl-go-gr-race': prog`
n := 0       // @start
go func() {
	n++        // @read,add,write
}()          // A
go func() {
	n++        // @read,add,write
}()          // B
wait()
fmt.Println(n) // @after
// order of steps: {=s}
`,
    'pl-go-gr-own': prog`
out := make([]string, 3) // @start
// seconds: {=ms}
for i, u := range urls { // @go
	wg.Add(1)
	go func() {            // @go
		defer wg.Done()
		out[i] = load(u)     // @write
	}()
}
wg.Wait()                // @wait
fmt.Println(out)         // @after
`,
  },
  syntax: {
    go: [
      'var ',
      ['wg sync.WaitGroup', 'counts who is still at work'],
      '\n',
      ['wg.Add(1)', 'one more; before the go line'],
      '\n',
      ['go func() {', 'starts it and goes on at once'],
      '\n\t',
      ['defer wg.Done()', 'one less, however the function ends'],
      '\n\twork()\n}()\n',
      ['wg.Wait()', 'stops here until the counter is 0'],
    ],
    runtime: [
      ['runtime.NumCPU()', 'how many processors there are'],
      '\n',
      ['runtime.NumGoroutine()', 'how many goroutines live now'],
      '\n',
      ['runtime.GOMAXPROCS(1)', 'use only this many processors'],
      '\n',
      ['time.Sleep(50 * time.Millisecond)', 'only this goroutine sleeps'],
    ],
    atomic: [
      'var ',
      ['n atomic.Int64', 'from the package sync/atomic; starts at 0'],
      '\n',
      ['n.Add(1)', 'read, add and write in one step'],
      '\n',
      ['n.Load()', 'read it'],
      '\n\n',
      ['go run -race .', 'in the terminal: reports races'],
    ],
    own: [
      'out := ',
      ['make([]int, len(xs))', 'all places are there before the start'],
      '\nfor i, x := range xs {\n\twg.Add(1)\n\tgo func() {\n\t\tdefer wg.Done()\n\t\t',
      ['out[i] = f(x)', 'only its own place; never append here'],
      '\n\t}()\n}\n',
      ['wg.Wait()', 'only now may main read out'],
    ],
  },
  bridge: {},
  labs: {
    'who-first': {
      code: goMain(['sync', 'time'], `	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		time.Sleep(30 * time.Millisecond)
		fmt.Println("A")
	}()
	fmt.Println("B")
	wg.Wait()
`),
      out: 'B\nA\n',
    },
    'ten-thousand': {
      code: goMain(['sync', 'time'], `	begin := time.Now()
	var wg sync.WaitGroup
	for range 10000 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			time.Sleep(50 * time.Millisecond)
		}()
	}
	wg.Wait()
	fmt.Println("less than a second:", time.Since(begin) < time.Second)
`),
      out: 'less than a second: true\n',
    },
    lost: {
      code: goMain(['sync', 'time'], `	n := 0
	var wg sync.WaitGroup
	for range 2 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			x := n
			time.Sleep(30 * time.Millisecond)
			n = x + 1
		}()
	}
	wg.Wait()
	fmt.Println(n)
`),
      out: '1\n',
    },
    together: {
      code: goMain(['sync', 'time'], `	begin := time.Now()
	var wg sync.WaitGroup
	for _, ms := range []int{30, 60, 90} {
		wg.Add(1)
		go func() {
			defer wg.Done()
			time.Sleep(time.Duration(ms) * time.Millisecond)
		}()
	}
	wg.Wait()
	d := time.Since(begin)
	fmt.Println(d >= 90*time.Millisecond, d < 180*time.Millisecond)
`),
      out: 'true true\n',
    },
  },
  breaks: {
    gone: goMistake({
      code: goMain(['time'], `	go hello()
	fmt.Println("bye")
`, `func hello() {
	time.Sleep(10 * time.Millisecond)
	fmt.Println("hello")
}`),
      at: 'go hello()',
      kind: 'wrong',
      shows: 'bye\n',
      why: 'main did not wait. It printed bye and ended, and the goroutine ended with it.',
      fix: [['import (\n	"fmt"\n	"time"\n)', 'import (\n	"fmt"\n	"sync"\n	"time"\n)'], ['	go hello()\n', '	var wg sync.WaitGroup\n	wg.Add(1)\n	go func() {\n		defer wg.Done()\n		hello()\n	}()\n	wg.Wait()\n']],
      out: 'hello\nbye\n',
    }),
    'bad-guest': goMistake({
      code: goMain(['time'], `	defer func() {
		if r := recover(); r != nil {
			fmt.Println("job failed")
		}
	}()
	go job()
	time.Sleep(50 * time.Millisecond)
	fmt.Println("main goes on")
`, `func job() {
	panic("no milk")
}`),
      at: 'go job()',
      kind: 'runtime',
      shows: 'panic: no milk\n',
      match: 'panic: no milk',
      why: 'The recover belongs to main. The panic is in another goroutine, and there nobody catches it. So the whole program ends.',
      fix: [['"time"', '"sync"'], ['	defer func() {\n		if r := recover(); r != nil {\n			fmt.Println("job failed")\n		}\n	}()\n	go job()\n	time.Sleep(50 * time.Millisecond)\n', '	var wg sync.WaitGroup\n	wg.Add(1)\n	go func() {\n		defer wg.Done()\n		defer func() {\n			if r := recover(); r != nil {\n				fmt.Println("job failed")\n			}\n		}()\n		job()\n	}()\n	wg.Wait()\n']],
      out: 'job failed\nmain goes on\n',
    }),
    three: goMistake({
      code: goMain(['sync', 'time'], `	visitors := 0
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			seen := visitors
			time.Sleep(20 * time.Millisecond)
			visitors = seen + 1
		}()
	}
	wg.Wait()
	fmt.Println(visitors)
`),
      at: ['seen := visitors', 'visitors = seen + 1'],
      kind: 'wrong',
      shows: '1\n',
      why: 'All three read the 0, and all three write a 1. Between reading and writing, the others came in.',
      fix: [['	"sync"\n', '	"sync"\n	"sync/atomic"\n'], ['	visitors := 0\n', '	var visitors atomic.Int64\n'], ['			seen := visitors\n			time.Sleep(20 * time.Millisecond)\n			visitors = seen + 1\n', '			time.Sleep(20 * time.Millisecond)\n			visitors.Add(1)\n'], ['fmt.Println(visitors)', 'fmt.Println(visitors.Load())']],
      out: '3\n',
    }),
    append: goMistake({
      code: goMain(['sync', 'time'], `	out := []int{}
	var wg sync.WaitGroup
	for i := 1; i <= 3; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			time.Sleep(time.Duration(120-30*i) * time.Millisecond)
			out = append(out, i*i)
		}()
	}
	wg.Wait()
	fmt.Println(out)
`),
      at: 'append(out, i*i)',
      kind: 'wrong',
      shows: '[9 4 1]\n',
      why: 'Whoever finishes first stands first. And if two append at the same moment, one result can even get lost.',
      fix: [['out := []int{}', 'out := make([]int, 3)'], ['out = append(out, i*i)', 'out[i-1] = i * i']],
      out: '[1 4 9]\n',
    }),
  },
  arrange: {
    wait: {
      before: goOpen(['sync', 'time'], '\tvar wg sync.WaitGroup\n', `func worker(i int, wg *sync.WaitGroup) {
	defer wg.Done()
	time.Sleep(time.Duration(i+1) * 30 * time.Millisecond)
	fmt.Println("worker", i)
}`),
      lines: ['\twg.Add({{3|1}})', '\tfor i := range 3 {', '\t\t{{go|defer}} worker(i, &wg)', '\t}', '\twg.{{Wait|Done}}()', '\tfmt.Println("all done")'],
      after: '}',
      out: 'worker 0\nworker 1\nworker 2\nall done\n',
    },
    lengths: {
      before: goOpen(['sync', 'time'], '\twords := []string{"tea", "milk", "go"}\n\tvar wg sync.WaitGroup\n\twg.Add(3)\n\tbegin := time.Now()\n', `func slowLen(w string) int {
	time.Sleep(40 * time.Millisecond)
	return len(w)
}`),
      lines: ['\tout := make([]int, {{len(words)|0}})', '\tfor i, w := range words {', '\t\tgo func() {', '\t\t\tout[{{i|0}}] = slowLen(w)', '\t\t\twg.{{Done|Wait}}()', '\t\t}()', '\t}', '\twg.Wait()'],
      after: '\tfast := time.Since(begin) < 100*time.Millisecond\n\tfmt.Println(out, fast)\n}',
      out: '[3 4 2] true\n',
    },
  },
  makes: {
    'sleep-sort': {
      idiom: 'Since Go 1.25: `wg.Go(func() { … })` does Add, go and Done in one.',
      starter: goMain(['sync', 'time'], `	var wg sync.WaitGroup
${GO_NUMS}	for _, n := range xs {
		// your code here
		time.Sleep(time.Millisecond)
		fmt.Println(n)
	}
	wg.Wait()
`),
    },
    schedule: {
      idiom: 'For many processors, a heap finds the one that is free first without looking at all of them.',
      starter: goMain([], `	p := 0
	fmt.Scan(&p)
${GO_NUMS}	free := make([]int, p)
	// your code here
	fmt.Println(free)
`),
    },
    'count-words': {
      idiom: 'Better still: add up inside the goroutine and touch the shared number once.',
      starter: goMain(['bufio', 'os'], `	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		line := in.Text()
		// your code here
		fmt.Println(line)
	}
`),
    },
    parts: {
      idiom: 'Split, compute apart, put together: this shape is called fork and join.',
      starter: goMain(['slices'], `	k := 0
	fmt.Scan(&k)
${GO_NUMS}	pieces := slices.Collect(slices.Chunk(xs, k))
	// your code here
	fmt.Println(pieces)
`),
    },
  },
}
export default pack
