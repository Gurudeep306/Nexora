// Timers run in order of their due time; equal times keep the order they were set in.
setTimeout(() => console.log('50 ms'), 50)
setTimeout(() => console.log('10 ms, first'), 10)
setTimeout(() => console.log('10 ms, second'), 10)
setTimeout(() => console.log('100 ms'), 100)
