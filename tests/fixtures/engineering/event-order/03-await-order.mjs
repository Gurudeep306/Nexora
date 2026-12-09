// An await gives way to the caller; the rest of the function runs as a microtask.
async function f() {
  console.log('f starts')
  await null
  console.log('f resumes')
}
f()
Promise.resolve().then(() => console.log('then after f() was called'))
console.log('caller continues')
