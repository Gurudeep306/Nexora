import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  finish: prog`
import asyncio

async def job(name, n):
    await asyncio.sleep(n * 0.05)
    print(name)

async def main():
    jobs = []
    for word in input().split():
        name, n = word.split(":")
        jobs.append(job(name, int(n)))
    await asyncio.gather(*jobs)
    print("all done")

asyncio.run(main())
`,
  limited: prog`
import asyncio

running = most = 0

async def load(i):
    global running, most
    running += 1
    most = max(most, running)
    await asyncio.sleep(0.01)
    running -= 1
    return i

async def main():
    limit, n = int(input()), int(input())
    gate = asyncio.Semaphore(limit)

    async def polite(i):
        async with gate:
            return await load(i)

    results = await asyncio.gather(*[polite(i) for i in range(n)])
    print(most, sum(results))

asyncio.run(main())
`,
  bank: prog`
import threading
from time import sleep

seats, people = map(int, input().split())
sold = 0
lock = threading.Lock()

def book():
    global seats, sold
    with lock:
        if seats > 0:
            sleep(0.02)
            seats -= 1
            sold += 1

threads = [threading.Thread(target=book) for _ in range(people)]
for t in threads: t.start()
for t in threads: t.join()
print("sold", sold, "left", seats)
`,
  chunks: prog`
def parts(n, k):
    size, rest = divmod(n, k)
    cuts, start = [], 0
    for i in range(k):
        end = start + size + (i < rest)
        cuts.append((start, end))
        start = end
    return cuts

def squares(part):
    return sum(i * i for i in range(*part))

n, k = map(int, input().split())
ps = parts(n, k)
print(*ps)
print(sum(map(squares, ps)))
`,
}
export default solutions
