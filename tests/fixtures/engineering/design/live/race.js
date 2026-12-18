import { spawn, join } from 'nexora:threads'

class Counter {
  count = 0

  add() {
    this.count = this.count + 1
  }
}

const counter = new Counter()
function work() {
  for (let i = 0; i < 3; i++) counter.add()
}
join(spawn(work), spawn(work))
console.log(counter.count)
