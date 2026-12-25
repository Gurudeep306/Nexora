import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* async, threads and processes. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-asy-loop': prog`
async def make(what, s):
    print(what, "on")     # @on
    await asyncio.sleep(s) # @wait
    print(what, "ready")  # @done

async def main():
    await asyncio.gather( # @start
        make("tea", {=a}),
        make("toast", {=b}))

asyncio.run(main())       # @after
`,
    'pl-py-asy-gather': prog`
async def main():
    # waits: {=d} seconds
    await load("A")      # @start,one
    await load("B")
    await load("C")

    await asyncio.gather( # @all
        load("A"),
        load("B"),
        load("C"))       # @after
`,
    'pl-py-asy-race': prog`
n = {=n}           # @start
# with lock: {=l}   @blocked

def add():  # in two threads
    global n
    x = n          # @read
    x = x + 1
    n = x          # @write

ts = [Thread(target=add)
      for _ in range(2)]
for t in ts: t.start()
for t in ts: t.join()
print(n)           # @after
`,
    'pl-py-asy-gil': prog`
def work():        # {=w}
    ...            # @cpu,io

t1 = Thread(target=work) # @start
t2 = Thread(target=work)
t1.start(); t2.start()
t1.join(); t2.join() # @after
`,
  },
  syntax: {
    async: [
      'import asyncio\n\n',
      ['async def', 'this function may await'],
      ' load(name):\n    ',
      ['await', 'wait, and let others run'],
      ' ',
      ['asyncio.sleep(1)', 'stands for a slow network'],
      '\n    return name\n\nasync def main():\n    x = await load("a")\n\n',
      ['asyncio.run(main())', 'starts the loop, once in a program'],
    ],
    gather: [
      ['await asyncio.gather', 'all at once; the results in this order'],
      '(\n    f(1), f(2))\n',
      ['t = asyncio.create_task(f(3))', 'starts it soon, and goes on'],
      '\n',
      ['await t', 'wait for it later'],
      '\n\ngate = ',
      ['asyncio.Semaphore(5)', 'lets five through at a time'],
      '\n',
      ['async with gate:', 'waits until there is room'],
      '\n    ...',
    ],
    threads: [
      'from concurrent.futures import ThreadPoolExecutor\nfrom threading import Lock\n\nwith ',
      ['ThreadPoolExecutor(8)', 'eight threads; the end waits for all'],
      ' as pool:\n    results = list(',
      ['pool.map(load, urls)', 'one call per input, in this order'],
      ')\n\nlock = Lock()\n',
      ['with lock:', 'only one thread at a time in here'],
      '\n    n += 1',
    ],
    pools: [
      ['asyncio', 'thousands of waits, in one thread'],
      '\n',
      ['ThreadPoolExecutor', 'waiting, with libraries that block'],
      '\n',
      ['ProcessPoolExecutor', 'calculating, on all cores'],
      '\n\n',
      ['if __name__ == "__main__":', 'needed around the start of processes'],
    ],
  },
  bridge: {},
  labs: {
    'in-turn': {
      code: prog`
import asyncio

async def task(name):
    print(name + "1", end=" ")
    await asyncio.sleep(0)
    print(name + "2", end=" ")

async def main():
    await asyncio.gather(
        task("a"), task("b"))

asyncio.run(main())
`,
      out: 'a1 b1 a2 b2 ',
    },
    'results-order': {
      code: prog`
import asyncio

async def load(name, wait):
    await asyncio.sleep(wait)
    return name

async def main():
    got = await asyncio.gather(
        load("a", 0.2),
        load("b", 0))
    print(got)

asyncio.run(main())
`,
      out: "['a', 'b']\n",
    },
    map: {
      code: prog`
from concurrent.futures import ThreadPoolExecutor
from time import sleep

def job(n):
    sleep(n / 20)
    return n

with ThreadPoolExecutor() as p:
    got = p.map(job, [3, 1, 2])
    print(list(got))
`,
      out: '[3, 1, 2]\n',
    },
    'waits-overlap': {
      code: prog`
from concurrent.futures import ThreadPoolExecutor
from time import perf_counter, sleep

start = perf_counter()
with ThreadPoolExecutor(4) as p:
    p.map(sleep, [0.2] * 4)
took = perf_counter() - start
print("under half a second:",
      took < 0.5)
`,
      out: 'under half a second: True\n',
    },
  },
  breaks: {
    'no-await': {
      code: prog`
import asyncio

async def make():
    await asyncio.sleep(0)
    return "tea"

async def main():
    cup = make()
    print(cup.upper().lower())

asyncio.run(main())
`,
      line: 8,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  …\n  File \"main.py\", line 9, in main\n    print(cup.upper().lower())\n          ^^^^^^^^^\nAttributeError: 'coroutine' object has no attribute 'upper'\n…\nRuntimeWarning: coroutine 'make' was never awaited",
      match: "AttributeError: 'coroutine' object has no attribute 'upper'",
      why: 'make() only makes a coroutine, and nobody has let it run. With await you wait for it and get the tea.',
      fix: prog`
import asyncio

async def make():
    await asyncio.sleep(0)
    return "tea"

async def main():
    cup = await make()
    print(cup.upper().lower())

asyncio.run(main())
`,
      out: 'tea\n',
    },
    'still-slow': {
      code: prog`
import asyncio
import time

async def load():
    await asyncio.sleep(0.2)

async def main():
    start = time.time()
    a, b = load(), load()
    await a
    await b
    took = time.time() - start
    if took < 0.35:
        print("together")
    else:
        print("one by one")

asyncio.run(main())
`,
      line: [10, 9, 11],
      kind: 'wrong',
      shows: 'one by one\n',
      why: 'The two calls start nothing yet. b begins only at its await, after a. gather, or create_task, starts both.',
      fix: prog`
import asyncio
import time

async def load():
    await asyncio.sleep(0.2)

async def main():
    start = time.time()
    await asyncio.gather(
        load(), load())
    took = time.time() - start
    if took < 0.35:
        print("together")
    else:
        print("one by one")

asyncio.run(main())
`,
      out: 'together\n',
    },
    'lost-steps': {
      code: prog`
from threading import Thread
from time import sleep

boxes = 10

def sell():
    global boxes
    left = boxes
    sleep(0.05)
    boxes = left - 1

a = Thread(target=sell)
b = Thread(target=sell)
for t in a, b: t.start()
for t in a, b: t.join()
print(boxes)
`,
      line: [8, 10],
      kind: 'wrong',
      shows: '9\n',
      why: 'Both read 10 before either has written. A lock around reading and writing makes them one step.',
      fix: prog`
from threading import Lock, Thread
from time import sleep

boxes = 10
lock = Lock()

def sell():
    global boxes
    with lock:
        left = boxes
        sleep(0.05)
        boxes = left - 1

a = Thread(target=sell)
b = Thread(target=sell)
for t in a, b: t.start()
for t in a, b: t.join()
print(boxes)
`,
      out: '8\n',
    },
    'blocks-all': {
      code: prog`
import asyncio
import time

async def clock():
    for _ in range(2):
        await asyncio.sleep(0.05)
        print("tick", end=" ")

async def work():
    time.sleep(0.3)
    print("work", end=" ")

async def main():
    await asyncio.gather(
        clock(), work())

asyncio.run(main())
`,
      line: 10,
      kind: 'wrong',
      shows: 'work tick tick ',
      why: 'time.sleep never gives the turn away, so the clock cannot tick. Send work that blocks into a thread: asyncio.to_thread.',
      fix: prog`
import asyncio
import time

async def clock():
    for _ in range(2):
        await asyncio.sleep(0.05)
        print("tick", end=" ")

async def work():
    await asyncio.to_thread(
        time.sleep, 0.3)
    print("work", end=" ")

async def main():
    await asyncio.gather(
        clock(), work())

asyncio.run(main())
`,
      out: 'tick tick work ',
    },
  },
  arrange: {
    steps: {
      before: 'import asyncio\n\nasync def price():\n    await asyncio.sleep(0)\n    return 250\n',
      lines: ['{{async def|def}} main():', '    p = {{await price()|price()}}', '    print(p + 50)', '{{asyncio.run(main())|main()}}'],
      out: '300\n',
    },
    locked: {
      before: 'from concurrent.futures import ThreadPoolExecutor\nfrom threading import Lock\n\nn = 0\nlock = Lock()\n',
      lines: ['def add():', '    global n', '    for _ in range(1000):', '        with {{lock|n}}:', '            n {{+= 1|= 1}}', 'with ThreadPoolExecutor(4) as pool:', '    for _ in range(4):', '        pool.{{submit|run}}(add)', 'print(n)'],
      out: '4000\n',
    },
  },
  makes: {
    finish: {
      starter: 'import asyncio\n\nasync def job(name, n):\n    print(name)  # your code here\n\nasync def main():\n    for word in input().split():\n        name, n = word.split(":")\n        await job(name, int(n))  # and here\n    print("all done")\n\nasyncio.run(main())\n',
      idiom: '`async for t in asyncio.as_completed(tasks)` (3.13) hands you each task when it is ready; then `await t`.',
    },
    limited: {
      starter: 'import asyncio\n\nrunning = most = 0\n\nasync def load(i):\n    global running, most\n    running += 1\n    most = max(most, running)\n    await asyncio.sleep(0.01)\n    running -= 1\n    return i\n\nasync def main():\n    limit, n = int(input()), int(input())\n    results = []\n    for i in range(n):\n        results.append(await load(i))  # your code here\n    print(most, sum(results))\n\nasyncio.run(main())\n',
      idiom: 'Be polite to servers: a limit of 5 to 10, and a pause when they answer "too many requests".',
    },
    bank: {
      starter: 'import threading\nfrom time import sleep\n\nseats, people = map(int, input().split())\nsold = 0\n\ndef book():\n    global seats, sold\n    if seats > 0:\n        sleep(0.02)\n        seats -= 1  # your code here\n        sold += 1\n\nthreads = [threading.Thread(target=book) for _ in range(people)]\nfor t in threads: t.start()\nfor t in threads: t.join()\nprint("sold", sold, "left", seats)\n',
      idiom: 'Hold a lock only briefly, and never wait for the network while you hold one.',
    },
    chunks: {
      starter: 'def parts(n, k):\n    return [(0, n)]  # your code here\n\ndef squares(part):\n    return sum(i * i for i in range(*part))\n\nn, k = map(int, input().split())\nps = parts(n, k)\nprint(*ps)\nprint(sum(map(squares, ps)))\n',
      idiom: 'Now `map` can become `pool.map` of a ProcessPoolExecutor, and nothing else has to change.',
    },
  },
}
export default pack
