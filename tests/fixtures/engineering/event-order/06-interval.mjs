// An interval repeats until it is cleared.
let n = 0
const id = setInterval(() => {
  n++
  console.log('tick', n)
  if (n === 3) clearInterval(id)
}, 10)
setTimeout(() => console.log('after the interval stops'), 100)
