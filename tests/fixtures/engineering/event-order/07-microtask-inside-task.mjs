// Microtasks queued by a task all run before the next task.
setTimeout(() => {
  console.log('task 1')
  Promise.resolve().then(() => console.log('microtask from task 1'))
}, 10)
setTimeout(() => console.log('task 2'), 10)
