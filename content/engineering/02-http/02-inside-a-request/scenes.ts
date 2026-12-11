/*
  The scenes of lesson 02-02 (LESSON-SPEC.md §3, lesson/scene.ts). Each plays
  a story on the shop of 02-01 (code/, on shop.example): `actions` are the
  Browser model's steps, `entry` the version of the server that answers, `at`
  the step a prediction asks about, `compose` the "send your own" editor. A
  `raw` action is a request typed by hand and sent exactly as written. No
  words here: every label is in en.md.
*/
const cart = { type: 'navigate', url: 'https://shop.example/cart' } as const
const pay = { type: 'submit', selector: '#pay' } as const
const form: [string, string] = ['Content-Type', 'application/x-www-form-urlencoded']
const json: [string, string] = ['Content-Type', 'application/json']
/** the page's own code placing an order with fetch() */
const order = (type: [string, string], body: string) => ({ type: 'fetch', url: '/orders', method: 'POST', headers: [type], body }) as const
/** a request typed by hand to shop.example, line by line */
const typed = (...lines: string[]) => ({ type: 'raw', url: 'https://shop.example/', text: lines.join('\r\n') }) as const

/** the browser's own request for the cart, with its Host line deleted */
// not-shown: HTTP/1.1 wire text, the same in every language (the message view prints it as sent, never translated)
const noHost = typed('GET /cart HTTP/1.1', 'User-Agent: NexoraBrowser/1.0', 'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', '', '')
/** the free model's raw request for item=book&note=धन्यवाद, unchanged (en.md, ai-check): it says 31 bytes, the content is 78 */
const aiNote = 'item=book&note=%E0%A4%A7%E0%A4%A8%E0%A5%8D%E0%A4%AF%E0%A4%B5%E0%A4%BE%E0%A4%A6'
// not-shown: HTTP/1.1 wire text, the same in every language (the message view prints it as sent, never translated)
const aiRequest = { type: 'raw', url: 'https://shop.example/', text: `POST /orders HTTP/1.1\nHost: shop.example\nContent-Type: application/x-www-form-urlencoded\nContent-Length: 31\n\n${aiNote}` } as const

export const cartOnly = { views: ['message', 'wire', 'browser'], parts: ['startLine', 'fields', 'emptyLine', 'content'], actions: [cart] }
export const cartAsk = { views: ['message', 'wire', 'browser'], parts: ['startLine', 'fields', 'emptyLine', 'content'], actions: [cart], at: 1 }
export const noHostAsk = { views: ['message', 'wire'], parts: ['startLine', 'fields'], actions: [cart, noHost], at: 2 }
export const noHostAll = { views: ['message', 'wire'], parts: ['startLine', 'fields'], actions: [cart, noHost] }
export const sendYourOwn = { views: ['message', 'wire', 'browser'], parts: ['startLine', 'fields', 'content'], actions: [cart], compose: true }
export const formAndJson = { views: ['message', 'wire', 'server'], parts: ['contentType', 'content', 'ordersStore'], actions: [cart, pay, order(json, '{"item":"book"}')] }
export const lengthAsk = { views: ['message', 'wire'], parts: ['contentLength', 'content'], actions: [cart, order(form, 'item=book&qty=2')], at: 2 }
export const hindiAsk = { views: ['message', 'wire'], parts: ['contentLength', 'content'], actions: [cart, order(form, 'item=book&qty=2'), order(json, '{"item":"book","note":"धन्यवाद"}')], at: 3 }
export const lengthAll = { views: ['message', 'wire'], parts: ['contentLength', 'content'], actions: [cart, order(form, 'item=book&qty=2'), order(json, '{"item":"book","note":"धन्यवाद"}')] }
export const jsonAsForm = {
  views: ['server', 'message', 'wire'],
  parts: ['postRoute', 'item', 'ordersStore', 'thanksReply'],
  actions: [cart, order(form, '{"item":"book"}')],
}
export const checked = {
  views: ['server', 'message', 'wire'],
  parts: ['postRoute', 'typeCheck', 'refused', 'item', 'itemCheck', 'ordersStore', 'thanksReply'],
  entry: 'code/server-check.js',
  actions: [cart, order(form, '{"item":"book"}'), order(json, '{"item":"book"}')],
}
export const aiRaw = { views: ['message', 'wire', 'server'], parts: ['contentLength', 'content'], actions: [cart, aiRequest] }
