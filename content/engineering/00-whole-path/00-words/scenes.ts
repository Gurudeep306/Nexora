/*
  The scenes of lesson 00-00 (LESSON-SPEC.md §3, lesson/scene.ts). Each plays
  a story on the shop (code/, on shop.example): `actions` are the Browser
  model's steps, `entry` the version of the server that answers, `at` the
  step a prediction asks about. No words here: every label is in en.md.
*/
const cart = { type: 'navigate', url: 'https://shop.example/cart' } as const
const pay = { type: 'submit', selector: '#pay' } as const

export const cartOpen = { views: ['browser', 'wire', 'server'], parts: ['client', 'cartRequest', 'server', 'cartReply'], actions: [cart] }
export const payOnce = { views: ['browser', 'wire', 'server'], parts: ['client', 'orderRequest', 'server', 'database', 'thanksReply'], actions: [cart, pay], at: 2 }
export const payThenCart = { views: ['wire', 'browser', 'server'], parts: ['cartRequest', 'orderRequest', 'database'], actions: [cart, pay, cart], at: 2 }
/** the same story played to its end, for the explain step after the prediction */
export const payThenCartAll = { views: ['wire', 'browser', 'server'], parts: ['cartRequest', 'orderRequest', 'database'], actions: [cart, pay, cart] }
export const payBug = { views: ['server', 'wire', 'browser'], parts: ['orderRequest', 'bugLine', 'errorReply'], entry: 'code/server-bug.js', actions: [cart, pay] }
