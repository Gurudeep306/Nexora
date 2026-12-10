// Scenes of the fixture lesson (tests/engineering-check.test.js, the P08 player).
// Each scene plays a story on the lesson's app (code/server.js on shop.example):
// `actions` are the Browser model's steps; `at` is the step a prediction asks
// about (the stage waits before it until the learner has answered).
const cart = { type: 'navigate', url: 'https://shop.example/cart' } as const
const pay = { type: 'submit', selector: '#pay' } as const

export const order = { views: ['browser', 'wire'], parts: ['postArrow', 'handler', 'reply'], actions: [cart, pay] }
export const refresh = { views: ['browser', 'wire'], parts: [], actions: [cart, pay, { type: 'reload' } as const], at: 3 }
// Be the system (P40): the learner answers shop.example's requests; the actions play one by one as they go on.
export const serve = { views: ['browser', 'wire'], parts: [], play: 'server', actions: [cart, pay] }
