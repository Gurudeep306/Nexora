// A timer set inside a microtask still waits for its own turn as a task.
Promise.resolve().then(() => {
  console.log('microtask')
  setTimeout(() => console.log('timer set in a microtask'), 10)
  queueMicrotask(() => console.log('nested microtask'))
})
setTimeout(() => console.log('timer set first'), 10)
