// finally runs whatever happened, and passes the result on.
Promise.resolve(1).finally(() => console.log('finally after a value')).then((v) => console.log('then got', v))
Promise.reject(new Error('no')).finally(() => console.log('finally after an error')).catch((e) => console.log('catch got', e.message))
