// A module can await at its top level; timers set before keep their place.
setTimeout(() => console.log('timer'), 100)
console.log('before await')
await new Promise((r) => setTimeout(r, 5))
console.log('after await')
