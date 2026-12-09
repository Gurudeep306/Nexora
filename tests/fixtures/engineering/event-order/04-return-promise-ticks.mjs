// Returning a promise from a then callback takes two extra microtasks (resolve with a thenable).
Promise.resolve().then(() => Promise.resolve()).then(() => console.log('chain with a returned promise'))
Promise.resolve().then(() => console.log('t1')).then(() => console.log('t2')).then(() => console.log('t3')).then(() => console.log('t4'))
