import { GO_NUMS, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const DEAD = 'fatal error: all goroutines are asleep - deadlock!\n'
const SLOW = `// slow gives the square of n. The larger n is, the sooner.
func slow(n int) int {
	time.Sleep(time.Duration(150-30*n) * time.Millisecond)
	return n * n
}`

/* Channels. Short sleeps make the order sure, so every output can be recorded from a real run. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-ch-handover': prog`
ch := make(chan int) // @start
// {=xs}
go func() {          // @start
	for _, x := range xs {
		ch <- x          // @send,send2
	}
}()
a := <-ch            // @take
b := <-ch            // @early,take2
fmt.Println(a, b)    // @after
`,
    'pl-go-ch-buffer': prog`
ch := make(chan int, {=c}) // @start
go func() {          // @start
	for i := range 4 {
		ch <- i + 1      // @send,full
	}
}()
somethingElse()
for range 4 {
	fmt.Println(<-ch)  // @take,after
}
`,
    'pl-go-ch-close': prog`
ch := make(chan int, 3)
// it holds {=xs}     @start
close(ch)            // @close
for {
	v, ok := <-ch      // @take,empty
	if !ok {           // @empty
		break            // @after
	}
}
`,
    'pl-go-ch-workers': prog`
for range 2 {           // @start
	wg.Add(1)
	go func() {
		defer wg.Done()
		for j := range jobs { // @take,next,idle
			results <- work(j) // @next,idle
		}
	}()
}
// seconds: {=xs}
wg.Wait()                // @after
`,
  },
  syntax: {
    channel: [
      'ch := ',
      ['make(chan int)', 'a channel for ints, without places'],
      '\n\ngo func() {\n\t',
      ['ch <- 7', 'send: waits until somebody takes it'],
      '\n}()\n\nx := ',
      ['<-ch', 'receive: waits until something comes'],
      '\n',
      ['<-ch', 'or just wait, and throw the value away'],
    ],
    buffered: [
      'ch := make(chan int, ',
      ['3', 'places: three sends need not wait'],
      ')\n',
      ['len(ch)', 'how many values are inside now'],
      '\n',
      ['cap(ch)', 'how many places there are'],
    ],
    close: [
      ['close(ch)', 'the sender says: that was all'],
      '\n\nv, ok := <-ch\n// ',
      ['ok is false', 'closed, and nothing left inside'],
      '\n\nfor v := ',
      ['range ch', 'takes values until ch is closed and empty'],
      ' {\n\t…\n}\n\nfunc count(n int) ',
      ['<-chan int', 'whoever gets this may only receive'],
      ' { … }',
    ],
    pool: [
      'for range ',
      ['3', 'three workers, however many jobs there are'],
      ' {\n\twg.Add(1)\n\tgo func() {\n\t\tdefer wg.Done()\n\t\tfor j := ',
      ['range jobs', 'all workers take from the same channel'],
      ' {\n\t\t\tresults <- work(j)\n\t\t}\n\t}()\n}\n…\n',
      ['close(jobs)', 'no more jobs: the loops can end'],
      '\ngo func() {\n\twg.Wait()\n\t',
      ['close(results)', 'once, when all workers are done'],
      '\n}()',
    ],
  },
  bridge: {},
  labs: {
    done: {
      code: goMain([], `	done := make(chan bool)
	go func() {
		fmt.Println("working")
		done <- true
	}()
	<-done
	fmt.Println("over")
`),
      out: 'working\nover\n',
    },
    'len-cap': {
      code: goMain([], `	ch := make(chan int, 3)
	ch <- 1
	ch <- 2
	<-ch
	fmt.Println(len(ch), cap(ch))
`),
      out: '1 3\n',
    },
    'after-close': {
      code: goMain([], `	ch := make(chan string, 1)
	ch <- "tea"
	close(ch)
	v, ok := <-ch
	fmt.Printf("%q %v\\n", v, ok)
	v, ok = <-ch
	fmt.Printf("%q %v\\n", v, ok)
`),
      out: '"tea" true\n"" false\n',
    },
    'as-finished': {
      code: goMain(['time'], `	jobs, results := make(chan int, 3), make(chan int)
	for _, ms := range []int{90, 30, 30} {
		jobs <- ms
	}
	close(jobs)
	for range 2 {
		go func() {
			for ms := range jobs {
				time.Sleep(time.Duration(ms) * time.Millisecond)
				results <- ms
			}
		}()
	}
	fmt.Println(<-results, <-results, <-results)
`),
      out: '30 30 90\n',
    },
  },
  breaks: {
    alone: goMistake({
      code: goMain([], `	ch := make(chan int)
	ch <- 7
	fmt.Println(<-ch)
`),
      at: 'ch <- 7',
      kind: 'runtime',
      shows: DEAD,
      match: 'all goroutines are asleep - deadlock!',
      why: 'main waits here until somebody takes the 7. But the one who would take it is main itself, one line later.',
      fix: [['	ch <- 7', '	go func() { ch <- 7 }()']],
      out: '7\n',
    }),
    'one-place': goMistake({
      code: goMain([], `	ch := make(chan string, 1)
	ch <- "a"
	ch <- "b"
	fmt.Println(<-ch, <-ch)
`),
      at: 'make(chan string, 1)',
      kind: 'runtime',
      shows: DEAD,
      match: 'all goroutines are asleep - deadlock!',
      why: 'There is one place, and a lies in it. For b, main would have to wait for a receiver, and there is none.',
      fix: [['make(chan string, 1)', 'make(chan string, 2)']],
      out: 'a b\n',
    }),
    'no-end': goMistake({
      code: goMain([], `	ch := make(chan int)
	go func() {
		ch <- 1
		ch <- 2
	}()
	for v := range ch {
		fmt.Println(v)
	}
`),
      at: 'ch <- 2',
      kind: 'runtime',
      shows: `1\n2\n${DEAD}`,
      match: 'all goroutines are asleep - deadlock!',
      why: 'After the 2, nothing more comes. But nobody said so, and range goes on waiting for a third value.',
      fix: [['		ch <- 2\n', '		ch <- 2\n		close(ch)\n']],
      out: '1\n2\n',
    }),
    'two-closers': goMistake({
      code: goMain(['sync', 'time'], `	results := make(chan int)
	var wg sync.WaitGroup
	for i := 1; i <= 2; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			defer close(results)
			time.Sleep(time.Duration(i) * 20 * time.Millisecond)
			results <- i
		}()
	}
	for r := range results {
		fmt.Println(r)
	}
	wg.Wait()
`),
      at: 'defer close(results)',
      kind: 'runtime',
      shows: '1\npanic: send on closed channel\n',
      match: 'send on closed channel',
      why: 'The first worker closed the channel for everybody. The second one still had something to send.',
      fix: [['			defer close(results)\n', ''], ['	for r := range results {\n		fmt.Println(r)\n	}\n	wg.Wait()\n', '	go func() {\n		wg.Wait()\n		close(results)\n	}()\n	for r := range results {\n		fmt.Println(r)\n	}\n']],
      out: '1\n2\n',
    }),
  },
  arrange: {
    collect: {
      before: goOpen([]),
      lines: ['\tch := make({{chan int|int}})', '\tfor i := 1; i <= 3; i++ {', '\t\tgo func() { {{ch <- i * 10|<-ch}} }()', '\t}', '\tfmt.Println(<-ch + <-ch + {{<-ch|ch}})'],
      after: '}',
      out: '60\n',
    },
    count: {
      before: 'package main\n\nimport "fmt"\n',
      lines: ['func count(n int) <-chan int {', '\tout := make(chan int)', '\tgo func() {', '\t\tfor i := range n {', '\t\t\t{{out <- i + 1|i + 1 <- out}}', '\t\t}', '\t\t{{close(out)|<-out}}', '\t}()', '\treturn {{out|n}}', '}'],
      after: '\nfunc main() {\n\tfor v := range count(3) {\n\t\tfmt.Print(v, " ")\n\t}\n}',
      out: '1 2 3 ',
    },
  },
  makes: {
    'even-odd': { idiom: 'A channel for one result, made by the function that computes it, works like a promise.', starter: goMain([], `${GO_NUMS}	// your code here\n	fmt.Println(xs)\n`) },
    'last-k': { idiom: 'len(ch) is only sure while no other goroutine uses ch. Here main is alone.', starter: goMain([], `	k := 0\n	fmt.Scan(&k)\n${GO_NUMS}	// your code here\n	fmt.Println(xs)\n`) },
    pipeline: { idiom: 'Each station owns its output: it makes the channel, sends to it and closes it.', starter: goMain([], `${GO_NUMS}	// your code here\n	fmt.Println(xs)\n`) },
    pool: {
      idiom: 'Places as jobs, and a slice for the results: then no results channel is needed.',
      starter: goMain(['time'], `	k := 0
	fmt.Scan(&k)
${GO_NUMS}	out := make([]int, len(xs))
	// your code here: k workers
	fmt.Println(out, slow(1))
`, SLOW),
    },
  },
}
export default pack
