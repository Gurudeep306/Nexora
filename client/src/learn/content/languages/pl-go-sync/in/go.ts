import { GO_NUMS, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const TICKS = `func ticks(n int) time.Duration {
	return time.Duration(n) * 20 * time.Millisecond
}`

/* select, context, locks and once. Short sleeps make the order sure, so every output comes from a real run. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-sy-select': prog`
red := taxi({=a})      // @start
blue := taxi({=b})     // @start
for range 2 {        // @again
	select {           // @wait
	case <-red:
		fmt.Println("red")  // @red
	case <-blue:
		fmt.Println("blue") // @blue
	}
}                    // @after
`,
    'pl-go-sy-context': prog`
ctx, cancel :=
	context.WithTimeout(  // @start
		context.Background(),
		{=limit}*time.Minute)
defer cancel()
go cook(ctx, food)     // @start,stop
// cooking: {=work} minutes
select {               // @wait
case <-food:           // @food
	fmt.Println("food")
case <-ctx.Done():     // @late
	fmt.Println("too late") // @go
}                      // @after
`,
    'pl-go-sy-mutex': prog`
// both: pay({=n})        @start
func pay(n int) bool {
	mu.Lock()            // @lock,wait
	defer mu.Unlock()    // @unlock
	if balance < n {
		return false       // @no
	}
	balance -= n         // @take
	return true
}                      // @after
`,
    'pl-go-sy-once': prog`
heat := sync.OnceValue(oven)

// {=n} cooks do this:   @start
o := heat()            // @first,others,all
o.bake()               // @after

func oven() *Oven {
	…                    // slow
	return o             // @hot
}
`,
  },
  syntax: {
    select: [
      'select {\ncase v := <-a:\n\t',
      ['…', 'runs if a was first; v is its value'],
      '\ncase ',
      ['<-time.After(time.Second)', 'ready after one second: a time limit'],
      ':\n\t…\n',
      ['default', 'optional: runs if nothing is ready now'],
      ':\n\t…\n}',
    ],
    context: [
      'ctx, cancel := context.WithTimeout(\n\t',
      ['context.Background()', 'the first ctx: it never ends'],
      ',\n\t2*time.Second)\n',
      ['defer cancel()', 'gives the timer back when you are done'],
      '\n\n',
      ['<-ctx.Done()', 'a channel that closes when it is over'],
      '\n',
      ['ctx.Err()', 'nil, or the reason why it is over'],
    ],
    mutex: [
      'type shop struct {\n\t',
      ['mu    sync.Mutex', 'ready to use as it is, open'],
      '\n\tstock map[string]int\n}\n\n',
      ['s.mu.Lock()', 'waits until the lock is free, then takes it'],
      '\n',
      ['defer s.mu.Unlock()', 'gives it back at every way out'],
      '\ns.stock["tea"]--',
    ],
    once: [
      'var once sync.Once\n',
      ['once.Do(load)', 'runs load the first time only'],
      '\n\nvar prices = ',
      ['sync.OnceValue(read)', 'makes a function that remembers its result'],
      '\n',
      ['prices()', 'the first call reads, the others get the same'],
    ],
  },
  bridge: {},
  labs: {
    default: {
      code: goMain([], `	ch := make(chan int, 1)
	look := func() {
		select {
		case v := <-ch:
			fmt.Println("got", v)
		default:
			fmt.Println("nothing yet")
		}
	}
	look()
	ch <- 5
	look()
	look()
`),
      out: 'nothing yet\ngot 5\nnothing yet\n',
    },
    child: {
      code: goMain(['context', 'time'], `	parent, cancel := context.WithCancel(context.Background())
	child, stop := context.WithTimeout(parent, time.Hour)
	defer stop()
	fmt.Println(child.Err())
	cancel()
	fmt.Println(child.Err())
`),
      out: '<nil>\ncontext canceled\n',
    },
    held: {
      code: goMain(['sync', 'time'], `	var mu sync.Mutex
	var wg sync.WaitGroup
	begin := time.Now()
	for range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			mu.Lock()
			defer mu.Unlock()
			time.Sleep(40 * time.Millisecond)
		}()
	}
	wg.Wait()
	fmt.Println(time.Since(begin) >= 120*time.Millisecond)
`),
      out: 'true\n',
    },
    'two-functions': {
      code: goMain(['sync'], `	var once sync.Once
	once.Do(func() { fmt.Println("tea") })
	once.Do(func() { fmt.Println("milk") })
`),
      out: 'tea\n',
    },
  },
  breaks: {
    break: goMistake({
      code: goMain([], `	stop := make(chan bool)
	close(stop)
	for i := range 3 {
		select {
		case <-stop:
			break
		default:
		}
		fmt.Println("round", i)
	}
	fmt.Println("end")
`),
      at: '			break',
      kind: 'wrong',
      shows: 'round 0\nround 1\nround 2\nend\n',
      why: 'Inside select, break leaves only the select. The loop goes on. A name for the loop says which one you mean.',
      fix: [['	for i := range 3 {', 'rounds:\n	for i := range 3 {'], ['			break', '			break rounds']],
      out: 'end\n',
    }),
    deaf: goMistake({
      code: goMain(['context', 'time'], `	ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer cancel()
	work(ctx)
`, `func work(ctx context.Context) {
	for i := range 4 {
		time.Sleep(40 * time.Millisecond)
		fmt.Println("step", i)
	}
}`),
      at: 'time.Sleep(40 * time.Millisecond)',
      kind: 'wrong',
      shows: 'step 0\nstep 1\nstep 2\nstep 3\n',
      why: 'work gets ctx but does not look at it. While it sleeps, it can hear nothing. Wait for both: the step and the end of ctx.',
      fix: [['		time.Sleep(40 * time.Millisecond)\n', '		select {\n		case <-time.After(40 * time.Millisecond):\n		case <-ctx.Done():\n			fmt.Println("stopped")\n			return\n		}\n']],
      out: 'step 0\nstep 1\nstopped\n',
    }),
    'key-kept': goMistake({
      code: goMain(['sync'], `	fmt.Println(take(5))
	fmt.Println(take(1))
`, `var mu sync.Mutex
var stock = 3

func take(n int) bool {
	mu.Lock()
	if stock < n {
		return false
	}
	stock -= n
	mu.Unlock()
	return true
}`),
      at: '		return false',
      kind: 'runtime',
      shows: 'false\nfatal error: all goroutines are asleep - deadlock!\n',
      match: 'all goroutines are asleep - deadlock!',
      why: 'On this way out, the lock is not given back. The second call waits for it for ever. defer mu.Unlock() right after Lock covers every way out.',
      fix: [['		return false', '		mu.Unlock()\n		return false']],
      out: 'false\ntrue\n',
    }),
    'new-once': goMistake({
      code: goMain(['sync'], `	menu()
	menu()
`, `func menu() {
	var once sync.Once
	once.Do(func() { fmt.Println("loading") })
}`),
      at: '	var once sync.Once',
      kind: 'wrong',
      shows: 'loading\nloading\n',
      why: 'Each call of menu makes a new once, and a new once has done nothing yet. It must live outside the function.',
      fix: [['func menu() {\n	var once sync.Once\n', 'var once sync.Once\n\nfunc menu() {\n']],
      out: 'loading\n',
    }),
  },
  arrange: {
    until: {
      before: goOpen(['time'], `	ch := make(chan int)
	go func() {
		for i := range 3 {
			ch <- i + 1
		}
	}()
	timeout := time.After(100 * time.Millisecond)
`),
      lines: ['\tfor {', '\t\tselect {', '\t\tcase v := {{<-ch|ch}}:', '\t\t\tfmt.Println(v)', '\t\tcase <-{{timeout|ch}}:', '\t\t\treturn'],
      after: '\t\t}\n\t}\n}',
      out: '1\n2\n3\n',
    },
    add: {
      before: `package main

import (
	"fmt"
	"sync"
	"time"
)

type counter struct {
	mu sync.Mutex
	n  int
}

func one() int {
	time.Sleep(10 * time.Millisecond)
	return 1
}
`,
      lines: ['func (c {{*counter|counter}}) add() {', '\tc.mu.{{Lock|Unlock}}()', '\told := c.n', '\tc.n = old + one()', '\tc.mu.Unlock()', '}'],
      after: `
func main() {
	var c counter
	var wg sync.WaitGroup
	for range 5 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			c.add()
		}()
	}
	wg.Wait()
	fmt.Println(c.n)
}`,
      out: '5\n',
    },
  },
  makes: {
    fastest: {
      idiom: 'The buffer of 1 lets the slower server put its answer down and end, though nobody takes it.',
      starter: goMain(['time'], `	var left, right, limit int
	fmt.Scan(&left, &right, &limit)
	// your code here
	fmt.Println(<-server("left", left), right, limit)
`, `${TICKS}

func server(name string, n int) <-chan string {
	ch := make(chan string, 1)
	go func() {
		time.Sleep(ticks(n))
		ch <- name
	}()
	return ch
}`),
    },
    kitchen: {
      idiom: 'Most functions of the library take ctx themselves, for example http.NewRequestWithContext.',
      starter: goMain(['time'], `	limit := 0
	fmt.Scan(&limit)
${GO_NUMS}	// your code here
	fmt.Println(ticks(limit), xs)
`, TICKS),
    },
    accounts: {
      idiom: 'Lock late, unlock early: the slow check stays outside the lock.',
      starter: goMain(['time'], `	sums := map[string]int{}
	name, n := "", 0
	for {
		if _, err := fmt.Scan(&name, &n); err != nil {
			break
		}
		// your code here
		fmt.Println(name, check(n))
	}
	fmt.Println(sums)
`, `// check takes a while and gives the amount back.
func check(n int) int {
	time.Sleep(20 * time.Millisecond)
	return n
}`),
    },
    memo: {
      idiom: 'If the numbers come one by one, protect the map with a Mutex as well.',
      starter: goMain(['sync/atomic', 'time'], `${GO_NUMS}	out := make([]int, len(xs))
	// your code here
	fmt.Println(out, slow(1))
	fmt.Println("calls", calls.Load())
`, `var calls atomic.Int64

func slow(x int) int {
	calls.Add(1)
	time.Sleep(20 * time.Millisecond)
	return x * x
}`),
    },
  },
}
export default pack
