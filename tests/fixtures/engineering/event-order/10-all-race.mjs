// Promise.all waits for every promise; Promise.race settles with the first.
const later = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms))
Promise.all([later(100, 'a'), later(10, 'b'), 'c']).then((xs) => console.log('all', xs.join(',')))
Promise.race([later(100, 'slow'), later(10, 'fast')]).then((v) => console.log('race', v))
