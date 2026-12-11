/*
  The scenes of lesson 02-01 (LESSON-SPEC.md §3, lesson/scene.ts). Each plays
  a story on the shop (code/, on shop.example): `actions` are the Browser
  model's steps, `entry` the version of the server that answers, `at` the
  step a prediction asks about. No words here: every label is in en.md.
*/
const cart = { type: 'navigate', url: 'https://shop.example/cart' } as const
const pay = { type: 'submit', selector: '#pay' } as const
const reload = { type: 'reload' } as const
const resend = { type: 'answer', resend: true } as const
const form = ['Content-Type', 'application/x-www-form-urlencoded'] as [string, string]
/** what the page's own code sends when it places the order with fetch(); `lose`: the answer is lost on the way back */
const order = (lose: boolean, headers: [string, string][] = [], body = 'item=book') => ({ type: 'fetch', url: '/orders', method: 'POST', headers: [form, ...headers], body, ...(lose ? { lose: true } : {}) }) as const
const key = ['Idempotency-Key', '8e0f3a52-41c2'] as [string, string]

export const shopOpen = { views: ['browser', 'wire', 'server'], parts: ['getArrow', 'cartReply'], actions: [cart] }
export const sendBoth = { views: ['browser', 'wire', 'server'], parts: ['getArrow', 'cartReply', 'postArrow', 'body', 'ordersStore', 'thanksReply'], actions: [cart, pay] }
export const refreshBoth = { views: ['browser', 'wire', 'server'], parts: ['getArrow', 'cartReply', 'postArrow', 'body', 'ordersStore', 'thanksReply'], actions: [cart, reload, pay, reload], at: 4 }
export const resendThrice = { views: ['browser', 'wire', 'server'], parts: ['getArrow', 'cartReply', 'postArrow', 'body', 'ordersStore', 'thanksReply'], actions: [cart, pay, reload, resend, reload, resend, reload, resend] }
export const prg = { views: ['browser', 'wire', 'server'], parts: ['postArrow', 'body', 'ordersStore', 'redirect', 'getOrder', 'orderReply'], entry: 'code/server-prg.js', actions: [cart, pay, reload], at: 3 }
export const prgDrop = { views: ['wire', 'server', 'browser'], parts: ['postArrow', 'ordersStore', 'lostReply'], entry: 'code/server-prg.js', actions: [cart, order(true), order(false)], at: 3 }
export const keyDrop = {
  views: ['wire', 'server', 'browser'],
  parts: ['postArrow', 'keyHeader', 'refused', 'keysStore', 'repeatReply', 'body', 'ordersStore', 'redirect', 'lostReply'],
  entry: 'code/server-key.js',
  actions: [cart, order(true, [key]), order(false, [key])],
  at: 3,
}
/** the AI's handler reads JSON, so the page sends its order as JSON */
const aiOrder = (lose: boolean) => ({ type: 'fetch', url: '/orders', method: 'POST', headers: [['Content-Type', 'application/json']] as [string, string][], body: '{"items":["book"],"amount":499,"paymentMethodId":"pm_card_4242"}', ...(lose ? { lose: true } : {}) }) as const
export const aiDrop = { views: ['wire', 'server', 'browser'], parts: ['chargesStore', 'ordersStore', 'lostReply'], entry: 'code/server-ai.js', actions: [cart, aiOrder(true), aiOrder(false)] }
// Be the system (P40): the learner answers shop.example's requests; the actions play one by one as they go on.
export const serve = { views: ['browser', 'wire'], parts: [], play: 'server', actions: [cart, pay] }
