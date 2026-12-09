// A rejected await throws inside the async function, where try/catch sees it.
async function f() {
  try {
    await Promise.reject(new Error('refused'))
  } catch (e) {
    console.log('caught', e.message)
  }
  return 'recovered'
}
f().then((v) => console.log(v))
console.log('sync end')
