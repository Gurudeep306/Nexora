// Synchronous code first, then every microtask, then the timer task.
console.log('sync 1')
setTimeout(() => console.log('timer'), 10)
Promise.resolve().then(() => console.log('microtask'))
console.log('sync 2')
