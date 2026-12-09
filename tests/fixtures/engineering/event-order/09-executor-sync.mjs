// The executor of new Promise runs at once; then callbacks never do.
const p = new Promise((resolve) => {
  console.log('executor')
  resolve('value')
  console.log('after resolve')
})
p.then((v) => console.log('then got', v))
console.log('after new Promise')
