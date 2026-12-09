// A promise chain and queueMicrotask share one queue, in the order jobs are queued.
Promise.resolve().then(() => console.log('a')).then(() => console.log('b'))
queueMicrotask(() => console.log('c'))
Promise.resolve().then(() => console.log('d'))
