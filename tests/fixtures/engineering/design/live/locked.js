import { spawn, join, Lock } from 'nexora:threads'

class Counter {
  count = 0
  lock = new Lock()

  add() {
    this.lock.acquire()
    this.count = this.count + 1
    this.lock.release()
  }
}

const counter = new Counter()
function work() {
  for (let i = 0; i < 3; i++) counter.add()
}
join(spawn(work), spawn(work))
console.log(counter.count)
