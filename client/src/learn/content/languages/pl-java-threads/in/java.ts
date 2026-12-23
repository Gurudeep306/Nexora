import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Threads in Java. Outputs and messages are recorded from real runs. */

const POOL = 'util.concurrent.Executors'
const LISTS = 'util.ArrayList util.List'
const PARK = 'util.concurrent.locks.LockSupport'

/** main with "throws InterruptedException", which join() and sleep() need. */
const waits = (code: string) => code.replace('main(String[] args) {', 'main(String[] args) throws InterruptedException {')

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-th-pool': prog`
try (var pool = Executors
    .newFixedThreadPool(2)) {  // @start
  for (int n : List.of({=s}))
    pool.submit(
      () -> work(n));       // @submit
}                           // @close
`,
    'pl-java-th-race': prog`
static int count = 0;       // @start
// count++ is really this:
int has = count;            // @read
has = has + 1;              // @add
count = has;                // @write
// moves: {=s}
println(count);             // @after
`,
    'pl-java-th-lock': prog`
synchronized (lock) {       // @lock
  count++;                  // @count
}                           // @unlock
// B locks {=s}
`,
    'pl-java-th-virtual': prog`
// {=s}
try (var ex = …) {          // @start
  for (var shop : shops)
    ex.submit(() ->
      ask(shop));           // @task
}                           // @after
`,
  },
  syntax: {
    executor: [
      'try (var pool = ',
      ['Executors.newFixedThreadPool(4)', 'four threads, ready to work'],
      ') {\n    ',
      ['Future<Integer> f', 'a ticket for a result to come'],
      ' = ',
      ['pool.submit(() -> count(text));', 'hand in the task, and go on at once'],
      '\n    // do something else\n    int n = ',
      ['f.get();', 'wait for the result'],
      '\n}',
      [' ', 'at the end of try, it waits for all tasks'],
      '\nThread t = new Thread(task);\n',
      ['t.start();', 'one thread by hand; not run()'],
      '\n',
      ['t.join();', 'wait until it is over'],
    ],
    shared: [
      'class Shop {\n    ',
      ['private int sold;', 'a field: shared by all who have the object'],
      '\n    private ',
      ['final List<String> names', 'final, but the list is still shared'],
      ' = new ArrayList<>();\n\n    void sell() {\n        ',
      ['int price = 5;', 'a local variable: each thread has its own'],
      '\n        ',
      ['sold++;', 'read, add, write: not safe'],
      '\n    }\n}',
    ],
    locks: [
      ['private final Object lock = new Object();', 'one key, for all who use sold'],
      '\n\nvoid sell() {\n    ',
      ['synchronized (lock) {', 'only one thread at a time gets in'],
      '\n        sold++;\n    }\n}\n\nAtomicInteger n = new AtomicInteger();\n',
      ['n.incrementAndGet();', 'count without a lock'],
      '\n\nMap<String, Integer> m = new ConcurrentHashMap<>();\n',
      ['m.merge(word, 1, Integer::sum);', 'one safe step for a whole update'],
    ],
    cheap: [
      'try (var ex = ',
      ['Executors.newVirtualThreadPerTaskExecutor()', 'a new virtual thread for every task'],
      ') {\n    for (Request r : requests) ',
      ['ex.submit(() -> answer(r));', 'just wait inside, as you like'],
      '\n}\n\n',
      ['Thread.startVirtualThread(task);', 'a single one'],
      '\n',
      ['Thread.sleep(100);', 'steps aside: others get the real thread'],
    ],
  },
  bridge: {},
  labs: {
    'run-start': { code: waits(java('Thread t = new Thread(\n        () -> System.out.println(Thread.currentThread().getName()),\n        "helper");\nt.run();\nt.start();\nt.join();')), out: 'main\nhelper\n' },
    'by-hand': { code: java('int count = 0;\nint a = count;\nint b = count;\ncount = a + 1;\ncount = b + 1;\nSystem.out.println(count);'), out: '1\n' },
    atomic: { code: java('AtomicInteger n = new AtomicInteger();\ntry (var pool = Executors.newFixedThreadPool(4)) {\n    for (int t = 0; t < 4; t++) {\n        pool.submit(() -> {\n            for (int i = 0; i < 100_000; i++) n.incrementAndGet();\n        });\n    }\n}\nSystem.out.println(n.get());', { uses: `${POOL} util.concurrent.atomic.AtomicInteger` }), out: '400000\n' },
    'ten-thousand': {
      code: java('long t = System.nanoTime();\nAtomicInteger done = new AtomicInteger();\ntry (var ex = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (int i = 0; i < 10_000; i++) {\n        ex.submit(() -> {\n            Thread.sleep(100);\n            return done.incrementAndGet();\n        });\n    }\n}\nlong seconds = (System.nanoTime() - t) / 1_000_000_000;\nSystem.out.println(done + " done, under 10 seconds: " + (seconds < 10));', { uses: `${POOL} util.concurrent.atomic.AtomicInteger` }),
      out: '10000 done, under 10 seconds: true\n',
    },
  },
  breaks: {
    future: mistake(java('try (var pool = Executors.newFixedThreadPool(2)) {\n    var answer = pool.submit(() -> 6 * 7);\n    System.out.println(answer + 1);\n}', { uses: POOL }), 'answer + 1', [['main(String[] args) {', 'main(String[] args) throws Exception {'], ['answer + 1', 'answer.get() + 1']], {
      kind: 'compile',
      shows: "Main.java:7: error: bad operand types for binary operator '+'\n            System.out.println(answer + 1);\n                                      ^\n  first type:  Future<Integer>\n  second type: int",
      match: "error: bad operand types for binary operator '+'",
      why: 'answer is a Future, a ticket for the number. get() waits until the number is there, and gives it to you.',
      out: '43\n',
    }),
    'too-early': mistake(java('Thread t = new Thread(() -> {\n    LockSupport.parkNanos(200_000_000);\n    answer = 42;\n});\nt.start();\nSystem.out.println(answer);', { uses: PARK, helpers: 'static int answer;' }), 'System.out.println(answer);', [['main(String[] args) {', 'main(String[] args) throws InterruptedException {'], ['t.start();\n', 't.start();\n        t.join();\n']], {
      kind: 'wrong',
      missing: true,
      shows: '0\n',
      why: 'start() does not wait. main went on and printed, while the thread was still at work. t.join() waits until it is over.',
      out: '42\n',
    }),
    'lock-int': mistake(java('synchronized (count) {\n    count++;\n}\nSystem.out.println(count);', { helpers: 'static int count;' }), 'synchronized (count)', [['static int count;', 'static final Object LOCK = new Object();\n    static int count;'], ['synchronized (count)', 'synchronized (LOCK)']], {
      kind: 'compile',
      shows: 'Main.java:5: error: unexpected type\n        synchronized (count) {\n                     ^\n  required: reference\n  found:    int',
      match: 'error: unexpected type',
      why: 'Only objects have a key, and an int is none. Make an object just for locking. It must be final, so that it is always the same one.',
      out: '1\n',
    }),
    daemon: mistake(java('Thread.startVirtualThread(() -> {\n    LockSupport.parkNanos(200_000_000);\n    System.out.println("sent");\n});', { uses: PARK }), 'Thread.startVirtualThread', [['main(String[] args) {', 'main(String[] args) throws InterruptedException {'], ['Thread.startVirtualThread(() -> {', 'Thread t = Thread.startVirtualThread(() -> {'], ['        });\n', '        });\n        t.join();\n']], {
      kind: 'wrong',
      shows: '',
      why: 'When main is over, the program ends. It does not wait for virtual threads. So wait yourself, with join() or an executor in a try.',
      out: 'sent\n',
    }),
  },
  arrange: {
    halves: arrange(['Future<Integer> a = pool.submit(() -> sum({{1, 50|0, 100}}));', 'Future<Integer> b = pool.submit(() -> sum(51, 100));', 'pool.close();', 'System.out.println(a.{{resultNow()|toString()}} + b.resultNow());'], '5050\n', { uses: `${POOL} util.concurrent.Future ${PARK}`, first: 'var pool = Executors.newFixedThreadPool(2);', free: [[0, 1]], helpers: 'static int sum(int from, int to) {\n    LockSupport.parkNanos(100_000_000);\n    int s = 0;\n    for (int i = from; i <= to; i++) s += i;\n    return s;\n}' }),
    'all-done': arrange(['try (var pool = Executors.newFixedThreadPool(10)) {', '    for (int i = 0; i < 100; i++) pool.submit({{() -> step(done)|step(done)}});', '}', 'System.out.println({{done.get()|done.incrementAndGet()}});'], '100\n', { uses: `${POOL} util.concurrent.atomic.AtomicInteger ${PARK}`, first: 'AtomicInteger done = new AtomicInteger();', helpers: 'static void step(AtomicInteger done) {\n    LockSupport.parkNanos(20_000_000);\n    done.incrementAndGet();\n}' }),
  },
  makes: {
    primes: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Future<Integer>> results = new ArrayList<>();\ntry (var pool = Executors.newFixedThreadPool(4)) {\n    while (in.hasNextInt()) {\n        int n = in.nextInt();\n        // your code here\n        if (n < 0) pool.shutdown();\n    }\n}\nfor (var f : results) System.out.println(f.resultNow());', { uses: `${LISTS} util.Scanner ${POOL} util.concurrent.Future`, helpers: 'static int primes(int n) {\n    int found = 0;\n    for (int i = 2; i <= n; i++) {\n        boolean prime = true;\n        for (int d = 2; d * d <= i && prime; d++) prime = i % d != 0;\n        if (prime) found++;\n    }\n    return found;\n}' }),
      idiom: 'As a stream: `numbers.parallelStream().map(n -> primes(n)).toList()` keeps the order, too.',
    },
    simulate: {
      starter: java('Scanner in = new Scanner(System.in);\nint count = 0;\nint[] has = new int[2];\nint[] moves = new int[2];\nfor (char c : in.next().toCharArray()) {\n    int t = c - \'A\';\n    // your code here\n    moves[t]++;\n}\nSystem.out.println(count);', { uses: 'util.Scanner' }),
      idiom: 'Tools that hunt for races do the same: they play through many orders of moves.',
    },
    'last-money': {
      starter: java('Scanner in = new Scanner(System.in);\nbalance = in.nextInt();\nint amount = in.nextInt();\nint people = in.nextInt();\nList<Future<Boolean>> all = new ArrayList<>();\ntry (var pool = Executors.newFixedThreadPool(people)) {\n    for (int i = 0; i < people; i++) {\n        all.add(pool.submit(() -> take(amount)));\n        LockSupport.parkNanos(20_000_000);\n    }\n}\nlong got = all.stream().filter(f -> f.resultNow()).count();\nSystem.out.println(got + " got it, " + balance + " left");', { uses: `${LISTS} util.Scanner ${POOL} util.concurrent.Future ${PARK}`, helpers: 'static final Object lock = new Object();\nstatic int balance;\n\nstatic boolean take(int amount) {\n    // your code here\n    return false;\n}\n\nstatic void slow() {\n    LockSupport.parkNanos(200_000_000);\n}' }),
      idiom: 'Keep locked parts short. A slow call inside a lock makes everybody wait.',
    },
    'fetch-all': {
      starter: java('Scanner in = new Scanner(System.in);\nint n = in.nextInt();\nlong t = System.nanoTime();\nlong sum = 0;\nList<Future<Integer>> prices = new ArrayList<>();\n// your code here\n\nfor (var f : prices) sum += f.resultNow();\nlong ms = (System.nanoTime() - t) / 1_000_000;\nSystem.out.println(sum + (ms < 2000 ? " in time" : " too slow"));', { uses: `${LISTS} util.Scanner ${POOL} util.concurrent.Future ${PARK}`, helpers: 'static int fetch(int i) {\n    LockSupport.parkNanos(100_000_000);\n    return i * i;\n}' }),
      idiom: 'If one of them fails, `f.get()` throws an ExecutionException with the real cause inside.',
    },
  },
}
export default pack
