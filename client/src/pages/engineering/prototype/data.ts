/*
  Sample data for the Nexora Engineering design prototype (phase P28).

  Every title and question comes from docs/engineering/CURRICULUM.md and the
  pilot lesson (docs/engineering/lessons/02-http/01-refresh-warning.md). The
  only made-up values are the ones that will be measured live once the
  engines exist (timings, progress); they are marked `sample` and the screens
  say so ("Sample: …"), so nothing here can be mistaken for a fact.
*/
import type { ActorKind } from '@/engineering/views/grammar'

/** The course's path: one request's journey, each module a station (PRESENTATION.md §3). */
export interface Station {
  module: number
  slug: string
  title: string
  /** sample progress, 0–1 */
  done: number
  /** a line shown instead of the module number */
  note?: string
}

export const PATH: Station[] = [
  // Studied first (CURRICULUM.md); a placement check skips it.
  { module: 15, slug: '15-start-from-zero', title: 'Start from zero', done: 0, note: 'Start here, or skip with a check' },
  { module: 8, slug: '08-browser', title: 'Inside the browser', done: 0 },
  { module: 1, slug: '01-networks', title: 'Networks', done: 1 },
  { module: 2, slug: '02-http', title: 'HTTP in depth', done: 0.34 },
  { module: 3, slug: '03-apis', title: 'APIs', done: 0 },
  { module: 4, slug: '04-server', title: 'Inside the server', done: 0 },
  { module: 5, slug: '05-security', title: 'Identity and security', done: 0 },
  { module: 6, slug: '06-data', title: 'Data', done: 0 },
  { module: 7, slug: '07-scale', title: 'Speed and scale', done: 0 },
  { module: 9, slug: '09-shipping', title: 'Shipping software', done: 0 },
  { module: 10, slug: '10-devices', title: 'Apps on devices', done: 0 },
  { module: 11, slug: '11-design', title: 'Designing real systems', done: 0 },
  { module: 12, slug: '12-ai', title: 'Building with AI', done: 0 },
  { module: 13, slug: '13-code', title: 'Designing and testing code', done: 0 },
  { module: 14, slug: '14-build', title: 'Build anything', done: 0 },
]

/** The hub's live panel: this page's own request, hop by hop. Sample values until the lab measures them. */
export interface Hop {
  from: ActorKind | 'you'
  label: string
  detail: string
  /** sample timing in ms */
  ms: number | null
}

export const HOPS: Hop[] = [
  { from: 'you', label: 'You', detail: 'Your browser starts the request', ms: null },
  { from: 'service', label: 'DNS', detail: 'nexoraguru.in looked up at a resolver', ms: 18 },
  { from: 'server', label: 'TLS 1.3', detail: 'A secure connection agreed with the server', ms: 42 },
  { from: 'server', label: 'HTTP/2', detail: 'The page asked for and sent back', ms: 96 },
  { from: 'browser', label: 'Drawn', detail: 'Your browser lays out and paints the page', ms: 64 },
]

export type LessonState = 'done' | 'going' | 'new'

export interface LessonRow {
  id: string
  question: string
  interview: string
  state: LessonState
}

/** Module 2's lessons (CURRICULUM.md, Module 2 — HTTP in depth). States are sample progress. */
export const MODULE_2: LessonRow[] = [
  { id: '02-01', question: 'Why does refreshing a payment page warn you?', interview: 'GET vs POST, safe and idempotent methods, PRG, idempotency keys', state: 'done' },
  { id: '02-02', question: 'What is actually inside a request and a response?', interview: 'Request structure, headers, body', state: 'done' },
  { id: '02-03', question: 'PUT, PATCH or POST?', interview: 'PUT vs PATCH vs POST, idempotency', state: 'going' },
  { id: '02-04', question: 'What is the server telling you with 200, 301, 404 and 500?', interview: 'Status code classes, 401 vs 403, 301 vs 302 vs 307', state: 'new' },
  { id: '02-05', question: 'How does a website remember you?', interview: 'Cookies, HttpOnly, Secure, SameSite', state: 'new' },
  { id: '02-06', question: "Why didn't my page change after I updated it?", interview: 'HTTP caching, ETag, Cache-Control', state: 'new' },
  { id: '02-07', question: 'Why does the browser block my request to another site?', interview: 'CORS, preflight, simple vs non-simple requests', state: 'new' },
  { id: '02-08', question: 'What does a redirect really do?', interview: 'Redirect codes, HSTS', state: 'new' },
  { id: '02-09', question: 'How is a file upload different from a form?', interview: 'Content-Type, multipart', state: 'new' },
  { id: '02-10', question: 'How does compression make pages smaller?', interview: 'Content negotiation, compression', state: 'new' },
]

/** Module 14's steps (CURRICULUM.md, Module 14). States are sample progress. */
export const BUILD_STEPS: LessonRow[] = [
  { id: '14-01', question: 'How do you turn an idea into something buildable?', interview: 'Requirements, user stories', state: 'done' },
  { id: '14-02', question: 'What data and API does the spec need?', interview: 'Data modelling, API design', state: 'done' },
  { id: '14-03', question: 'Which tools should you build with?', interview: 'Choosing a stack', state: 'going' },
  { id: '14-04', question: 'Build the server, by hand or with AI', interview: 'Backend structure', state: 'new' },
  { id: '14-05', question: 'Build the pages, by hand or with AI', interview: 'Frontend structure, state', state: 'new' },
  { id: '14-06', question: 'Is it safe?', interview: 'OWASP basics in practice', state: 'new' },
  { id: '14-07', question: 'Will it still work tomorrow?', interview: 'Testing strategy', state: 'new' },
  { id: '14-08', question: 'How do you put it on the internet for free?', interview: 'Deployment, hosting choices', state: 'new' },
  { id: '14-09', question: "It's live. How do you know it works?", interview: 'Monitoring, debugging in production', state: 'new' },
]

/** Interview practice: drills grouped by topic, each tied to the lesson that teaches it. `due` is a sample spaced repeat. */
export interface Drill {
  question: string
  lesson: string
  due?: boolean
}

export const DRILL_TOPICS: { topic: string; drills: Drill[] }[] = [
  {
    topic: 'HTTP methods',
    drills: [
      { question: 'Why does refreshing a page that came from a POST warn you?', lesson: '02-01', due: true },
      { question: 'What is the difference between PUT, PATCH and POST when repeated?', lesson: '02-03' },
    ],
  },
  {
    topic: 'Status codes',
    drills: [{ question: 'When do you return 401 and when 403?', lesson: '02-04', due: true }],
  },
  {
    topic: 'Cookies and sessions',
    drills: [{ question: 'What do HttpOnly, Secure and SameSite each protect against?', lesson: '02-05' }],
  },
  {
    topic: 'Caching',
    drills: [{ question: 'How does a browser use ETag and Cache-Control together?', lesson: '02-06' }],
  },
  {
    topic: 'CORS',
    drills: [{ question: 'Why does the browser send a preflight OPTIONS request?', lesson: '02-07' }],
  },
]

/** The pilot lesson's first prediction (lesson 02-01, block predict-1). */
export const PREDICT_1 = {
  prompt: 'Now refresh both pages, one at a time. Before you do: which refresh will make the browser ask you first?',
  options: [
    { id: 'a', text: 'Both.', right: false, why: 'Refreshing the cart only asks for the page again, so there is nothing to warn about. The browser asks only when repeating the request could change something.' },
    { id: 'b', text: 'Only the "Thank you" page.', right: true, why: 'Right. That page was the answer to a POST, so refreshing it means sending the POST again. The cart page was the answer to a GET, which only reads.' },
    { id: 'c', text: 'Only the cart.', right: false, why: 'The cart was fetched with GET, which the browser may repeat freely. The warning belongs to the page that came from a POST.' },
    { id: 'd', text: "Neither: browsers don't warn.", right: false, why: 'They do. When you refresh a page that came from a POST, browsers ask before sending it again, because the request might not be safe to repeat.' },
  ],
}

/** The pilot lesson's server code (lesson 02-01, code/server.js). */
export const SERVER_JS = [
  "import { server, store } from 'nexora:server'",
  "import { pages } from './pages.js'",
  "import { catalog } from './catalog.js'",
  '',
  'const app = server()',
  "const orders = store('orders')",
  '',
  "app.get('/cart', (req, res) => {",
  '  res.send(pages.cart({ items: catalog.all() }))',
  '})',
  '',
  "app.post('/orders', (req, res) => {",
  '  const item = req.body.item',
  '  const order = orders.insert({ item, price: catalog.price(item) })',
  '  res.send(pages.thanks({ order }))',
  '})',
  '',
  'export default app',
]

/** The Why chain for "the browser asked before resending" (UX.md §3). */
export const WHY_CHAIN = [
  { text: 'The request was a POST', where: 'event 7', show: 'event' as const },
  { text: 'The shop takes the order as a POST', where: 'server.js:12', show: 'line' as const },
  { text: 'POST is not a safe method', where: 'RFC 9110 §9.2.1', show: 'source' as const },
]
