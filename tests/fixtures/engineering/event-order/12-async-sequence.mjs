// Awaiting a timer pauses the function for that task; other code keeps running.
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
async function job(name, ms) {
  console.log(name, 'starts')
  await wait(ms)
  console.log(name, 'done')
  return name
}
job('A', 100).then((v) => console.log('result', v))
job('B', 10).then((v) => console.log('result', v))
console.log('both started')
