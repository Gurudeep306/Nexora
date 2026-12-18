# Pilot lesson 02-01: Why does refreshing a payment page warn you?

This is the **bar for every lesson**: its completeness, its order, its tone.
It is written here as one document so it can be reviewed. When built, it
becomes `content/engineering/02-http/01-refresh-warning/` (`lesson.json`,
`en.md`, `code/server.js`, `code/server-prg.js`, `code/server-key.js`, the
support files `code/pages.js` and `code/catalog.js`, `scenes.ts`) exactly as `LESSON-SPEC.md` describes.
The `@@` markers below are the block ids of `en.md`.

- **Module:** 2, HTTP in depth. **Labels:** Live (the shop's server, in the
  Sandbox), Model (the Nexora Browser), and Live in your real browser (the
  lab server's shop, in a new tab).
- **Time:** about 25 minutes including Explore.
- **Engines:** Sandbox (with the shop's in-memory store) and the Nexora
  Browser; the lab server's copy of the shop for the real-browser step.
- **Learner can do at the end:** explain safe and idempotent methods, why
  the browser warns before resending a POST, and two ways to stop duplicate
  actions (Post/Redirect/Get and idempotency keys); answer the interview
  questions on them completely.

---

## The code

Three versions of the shop's server, each a complete file in our Sandbox
framework (`ENGINES.md` §1). `pages.js` (the HTML of each page) and
`catalog.js` (the items and their prices) are the shop's own small modules;
they appear in the Project map but are not walked line by line here.

`code/server.js`, as the shop starts:

```js
1  import { server, store } from 'nexora:server'
2  import { pages } from './pages.js'
3  import { catalog } from './catalog.js'
4
5  const app = server()
6  const orders = store('orders')
7
8  app.get('/cart', (req, res) => {
9    res.send(pages.cart({ items: catalog.all() }))
10 })
11
12 app.post('/orders', (req, res) => {
13   const item = req.body.item
14   const order = orders.insert({ item, price: catalog.price(item) })
15   res.send(pages.thanks({ order }))
16 })
17
18 export default app
```

`code/server-prg.js`, Fix 1 (lines 1–14 are the same as in `server.js`):

```js
15   res.status(303).header('Location', `/orders/${order.id}`).send()
16 })
17
18 app.get('/orders/:id', (req, res) => {
19   res.send(pages.order({ order: orders.get(req.params.id) }))
20 })
21
22 export default app
```

`code/server-key.js`, Fix 2 (lines 1–6 are the same; line 7 adds a second
store):

```js
7  const keys = store('idempotency-keys')
8
9  app.post('/orders', (req, res) => {
10   const key = req.header('Idempotency-Key')
11   if (!key) return res.status(400).send('Idempotency-Key header required')
12   const seen = keys.get(key)
13   if (seen) return res.status(303).header('Location', seen.location).send()
14   const item = req.body.item
15   const order = orders.insert({ item, price: catalog.price(item) })
16   keys.set(key, { location: `/orders/${order.id}` })
17   res.status(303).header('Location', `/orders/${order.id}`).send()
18 })
19
20 export default app
```

The `GET /cart` and `GET /orders/:id` handlers are unchanged in
`server-key.js` and are left out above for space; the real file has them.

---

@@ file pages.js
The shop's pages: small functions that turn data into the HTML you see.
@@ file catalog.js
The items the shop sells and their prices.

@@ title
Why does refreshing a payment page warn you?

@@ question
You pay for something online. The "Thank you" page loads. You press refresh,
and the browser stops you: "Confirm form resubmission: the page that you're
looking for used information that you entered…". Refresh any ordinary page
and nothing like that happens.

Why does the browser treat these two pages differently, and what would
happen if it didn't warn you?

By the end of this lesson you will be able to explain exactly what the
browser knows about each request, what "safe" and "idempotent" mean in HTTP,
and the two techniques real shops and payment systems use so that one click
never becomes two orders.

@@ explore-1
On the left is a small browser with a shop open in it. Its insides are
open: you can see its history and every decision it makes. The shop's server
runs beside it, and the Wire view between them shows every request the
browser sends and every response it gets back.

1. Open **Cart**. Watch the request appear.
2. Press **Pay ₹499**. Watch the second request.

Look at the first line of each request.

@@ label scene.sendBoth.cart
Open cart
@@ label scene.sendBoth.pay
Pay ₹499

@@ explain-requests
### Two requests, two methods

Every HTTP request starts with a **method**: a word that says what kind of
action the request is. Your two requests used different ones:

- Opening the cart sent **GET /cart**. GET means "send me this resource". It
  asks for something and changes nothing.
- Paying sent **POST /orders**, with a **body** carrying the form's data
  (`item=book`). POST means "here is some data; process it". What
  processing means is up to the server. Here, it creates an order.

The method is not decoration. It is a promise the client makes about what
the request does, and the rest of the web (your browser, caches, proxies,
crawlers) relies on that promise. HTTP's specification, RFC 9110, defines
what each method promises (RFC 9110, §9).

Now look at the server code. Line 8 runs for the GET; line 12 runs for the
POST. Select a line to see which request it handled.

@@ line server.js:1
Brings in two parts of the Sandbox framework: `server`, which makes a web
server, and `store`, which keeps a list of records in memory.
@@ line server.js:2
Brings in the shop's pages: small functions that turn data into HTML.
@@ line server.js:3
Brings in the catalogue: the items the shop sells and their prices.
@@ line server.js:5
Creates the server: an object that receives requests and decides which code
handles each one.
@@ line server.js:6
Opens the shop's list of orders. Every order the server creates is stored
here, so you can see exactly how many exist.
@@ line server.js:8
Registers a handler for **GET** requests to `/cart`. The server runs the code
inside whenever a request with exactly that method and path arrives.
@@ line server.js:9
Builds the cart page and sends it back. Nothing is stored or changed:
running this a hundred times leaves the shop exactly as it was.
@@ line server.js:10
Ends the GET handler.
@@ line server.js:12
Registers a handler for **POST** requests to `/orders`. A GET to the same
path would not run this code.
@@ line server.js:13
Reads which item was bought from the form data in the request's body.
@@ line server.js:14
Creates a new order and stores it. **This line changes the shop:** every
time it runs, there is one more order. The price comes from the shop's own
catalogue, never from the request, because anything in a request can be
changed by whoever sends it.
@@ line server.js:15
Sends back the "Thank you" page directly, as the answer to the POST.
@@ line server.js:16
Ends the POST handler.
@@ line server.js:18
Makes the app available to the Sandbox, which runs it.

@@ predict-1
Now refresh both pages, one at a time. Before you do: which refresh will make
the browser ask you first?

@@ predict-1.a
Both.
@@ predict-1.a.why
Refreshing the cart only asks for the page again, so there is nothing to
warn about. The browser asks only when repeating the request could change
something.
@@ predict-1.b
Only the "Thank you" page.
@@ predict-1.b.why
Right. That page was the answer to a POST, so refreshing it means sending
the POST again. The cart page was the answer to a GET, which only reads.
@@ predict-1.c
Only the cart.
@@ predict-1.c.why
The cart was fetched with GET, which the browser may repeat freely. The
warning belongs to the page that came from a POST.
@@ predict-1.d
Neither: browsers don't warn.
@@ predict-1.d.why
They do. When you refresh a page that came from a POST, browsers ask before
sending it again, because the request might not be safe to repeat.

@@ explain-safe
### What the browser knows: safe methods

A refresh doesn't reload "the page". It **repeats the request that produced
the page**. For the cart, that is GET /cart. For the "Thank you" page, it is
POST /orders, with the same body.

The browser doesn't know what the shop's code does. It knows only the
method, and the method carries a promise:

- **Safe methods** promise that the request is a read: the client is not
  asking for any change on the server (RFC 9110, §9.2.1). GET, HEAD, OPTIONS
  and TRACE are safe.
- **POST is not safe.** The client may be asking for a change: an order, a
  payment, a message, a deletion.

So the browser can repeat a GET whenever it wants: on refresh, when you go
back, when it prefetches a link you might click. Before repeating a POST, it
must ask you, because only you know whether sending it twice is what you
want. The standard says user agents should make users aware of an unsafe
action before it is requested (RFC 9110, §9.2.1). The warning is that rule in
practice.

@@ real-browser
### Now in your real browser

Press **Open in a new tab**. The same shop opens in your own browser, served
by our lab server. Pay, then press your browser's own refresh button.

Your browser shows its own version of the warning (each browser words it
differently). This is the rule you just read, carried out by the real thing.

@@ indepth browsers-differ
**Where browsers don't agree.** The rule says browsers should make you aware
before repeating an unsafe request; it doesn't say exactly how. Most
differences are in wording, but one is in behaviour: when a script reloads a
page inside an embedded frame, some browsers resend the POST without asking.
That is one more reason the server must not rely on the browser's warning,
which is what the rest of this lesson is about.

@@ indepth safe-means
**What "safe" does not mean.** A safe request can still have effects the
server chooses to have: writing a log line, counting a page view, warming a
cache. What matters is that the client did not ask for them and is not
responsible for them (RFC 9110, §9.2.1). A server that deletes data when it
receives a GET is breaking the promise, and the web will punish it: crawlers,
link previews and browser prefetching all send GETs on their own. There have
been real incidents of web crawlers wiping data by following "delete" links
that used GET.

@@ break-1
### Break it: what if the browser didn't ask?

Choose **Resend anyway** three times, and watch the orders list on the
server side.

@@ explain-duplicates
### Three orders, three charges

Each resend ran line 14 again. The shop now holds four orders for one book,
and a real shop would have charged you four times. Nothing went wrong in the
network. Every request was delivered and handled correctly. The problem is
that **the same action was requested four times**, and the server had no way
to know they were one intention.

The same thing happens without any refresh:

- you double-click "Pay";
- the network drops just after the server saved the order, but before the
  response reached you, and you (or your app) try again;
- a mobile app retries automatically after a timeout.

So the browser's warning protects only one case, and only if the user reads
it. Real systems need the server's design itself to make repeats harmless.
Two techniques do this. The first fixes the refresh; the second fixes all
of the cases above.

@@ explain-idempotent
### Idempotent: harmless to repeat

HTTP names the property we are missing. A method is **idempotent** when
sending the same request many times has the same intended effect on the
server as sending it once (RFC 9110, §9.2.2).

| Method | Safe | Idempotent | Why |
|---|---|---|---|
| GET, HEAD, OPTIONS, TRACE | yes | yes | They don't ask for a change, so repeating them changes nothing |
| PUT | no | yes | "Make this resource look exactly like this." Doing it twice leaves the same result |
| DELETE | no | yes | "Remove this resource." After the first one it is gone; more don't remove anything further |
| POST | no | no | "Process this." Each one may create something new |
| PATCH | no | not guaranteed | Depends on the change: "set name to Asha" is idempotent, "add ₹100" is not |

Idempotency is about the **effect on the server**, not the response. The
second DELETE of the same item may answer 404 Not Found instead of 204 No
Content, yet the method is still idempotent: the server's state after two
deletes is the same as after one.

This property is why clients and proxies may automatically retry an
idempotent request when a connection fails before the response arrives
(RFC 9110, §9.2.2), but must not do so for POST without knowing it is safe
to.

@@ predict-2
The order form must stay a POST: it creates something new. Which change on
the server stops a refresh from creating a second order?

@@ predict-2.a
Change the form to use GET.
@@ predict-2.a.why
That makes things worse. GET promises a read, so the browser, crawlers and
link previews may send it whenever they like, without asking. A GET that
creates orders would create them by accident. Never use GET to change data.
@@ predict-2.b
After saving the order, send the browser to a separate page that shows it.
@@ predict-2.b.why
Right. This is Post/Redirect/Get, explained next. The page you end on is
then the answer to a GET, so a refresh repeats only that GET.
@@ predict-2.c
Disable the refresh button with JavaScript.
@@ predict-2.c.why
Pages can't control the browser's refresh, and it wouldn't help with
double-clicks, back-and-forward or network retries anyway.
@@ predict-2.d
Nothing can stop it; the browser warning is the only protection.
@@ predict-2.d.why
The server's design can stop it completely, as the next two fixes show.

@@ fix-1
### Fix 1: Post/Redirect/Get

Switch the shop to the fixed server code and pay again. Watch the Wire view:
there are now **two** requests for one click.

1. **POST /orders** creates the order. The server does not answer with the
   page. It answers **303 See Other** with a `Location` header pointing at
   the new order, `/orders/17`.
2. The browser follows the redirect with **GET /orders/17**, and that
   response is the "Thank you" page.

Now refresh. No warning, and still one order. The page on screen is the
answer to a GET, so the refresh repeats only that read.

This pattern is called **Post/Redirect/Get (PRG)**. It is the standard way
to end any form that changes data.

@@ line server-prg.js:15
Answers the POST with status **303 See Other** and a `Location` header,
instead of a page. 303 tells the browser: "the result is over there; fetch
it with GET" (RFC 9110, §15.4.4).
@@ line server-prg.js:18
A new handler: **GET** `/orders/:id` shows one existing order. `:id` matches
any value in that part of the path, such as `17`.
@@ line server-prg.js:19
Reads the order and shows it. It only reads, so it is safe to refresh,
bookmark, share or open again from history.
@@ line server-prg.js:20
Ends the new handler.

@@ indepth redirect-codes
**Why 303 and not 302 or 307?** All three are redirects, but they differ in
what happens to the method:

- **303 See Other** always tells the client to fetch the new location with
  GET. That is exactly what PRG needs.
- **302 Found** was originally meant to keep the method, but early browsers
  changed POST to GET anyway; the standard now allows either (RFC 9110,
  §15.4.3). It usually works, but 303 says what you mean.
- **307 Temporary Redirect** keeps the method and body: the browser would
  POST again to the new address, recreating the problem (RFC 9110, §15.4.8).

@@ explain-limits-prg
### What PRG does not fix

PRG fixes refresh, back and bookmarks. It does not fix a double-click that
sends two POSTs before the first answer arrives, or a retry after the
network dropped the response. In both cases the server receives two POSTs.
For those, the server must be able to recognise a repeat.

@@ fix-2
### Fix 2: an idempotency key

Turn on **Idempotency key** in the shop and pay, then press **Simulate
network drop**: the server saves the order, but the response is lost, and
the client retries.

Watch the request headers. When the form is first shown, the client
generates a random, unique key, for example
`Idempotency-Key: 8e0f…c2`, and sends it with the POST. The server:

1. looks the key up;
2. if it is new, processes the order and saves the response under that key;
3. if it has seen the key before, does **not** process again, and returns the
   saved response.

The retry arrives with the same key, so the server answers with the first
order. One intention, one order, however many times it is sent.

This is how payment APIs make charging safe to retry. An IETF working group
is standardising this header as `Idempotency-Key`; it is still a draft, but
the technique is in wide use (draft-ietf-httpapi-idempotency-key-header).

@@ line server-key.js:7
A second store: every idempotency key the shop has seen, with the answer it
gave.
@@ line server-key.js:9
The same POST handler, now protected.
@@ line server-key.js:10
Reads the key the client sent in the `Idempotency-Key` header.
@@ line server-key.js:11
Refuses a payment without a key (400 Bad Request), so no client can skip the
protection by accident.
@@ line server-key.js:12
Looks the key up.
@@ line server-key.js:13
Seen before: this is a repeat. Answer exactly as the first time and **do not
create another order**.
@@ line server-key.js:14
New key: read the item, as before.
@@ line server-key.js:15
Create the order, once.
@@ line server-key.js:16
Remember the key with the answer, so any repeat gets the same answer.
@@ line server-key.js:17
Answer with 303 to the new order, as in Fix 1.
@@ line server-key.js:18
Ends the handler.
@@ line server-key.js:20
Makes the app available to the Sandbox.

@@ indepth idempotency-key-details
**Getting the details right.**

- **Where the key comes from:** the client creates it, once per intention (one
  checkout), not once per request. A retry must reuse it; a new purchase must
  get a new one.
- **What is stored:** the key, a fingerprint of the request body, and the
  response. If the same key arrives with a *different* body, the server
  refuses it (usually 422), because it is a mistake, not a retry.
- **At the same moment:** if the retry arrives while the first request is
  still being processed, the server must not start a second one. It either
  waits or answers 409 Conflict.
- **How long:** keys are kept for a limited time (often 24 hours or more),
  long enough to cover every realistic retry.
- **Scope:** keys belong to one user or account, so one person's key can't
  collide with another's.

@@ ai-check
### AI check

We asked an AI model: "Write an Express handler that creates an order and
charges the card. Make it production-ready." Here is part of its answer
(written by an AI model, shown unchanged):

```js
app.post('/orders', async (req, res) => {
  const charge = await payments.charge(req.user.card, req.body.amount)
  const order = await db.orders.insert({ item: req.body.item, chargeId: charge.id })
  res.status(201).json(order)
})
```

It looks complete: it charges, saves and answers 201 Created. Run it in the
shop, then press **Simulate network drop**. What goes wrong, and why?

@@ ai-check.answer
The client retries after the dropped response, and the customer is charged
twice. The handler has no idempotency key, so it cannot tell a retry from a
new purchase. It also charges *before* saving the order: if saving fails, the
money is taken with no order recorded. A safer version checks an idempotency
key first, records the order as "pending", charges with the same key (payment
providers accept one), then marks it paid.

@@ ai-check.prompt
A prompt that would have avoided it: "…Requests may be retried after a
timeout. A retry with the same Idempotency-Key header must never charge
twice, including when it arrives while the first request is still running.
If any step fails, no money is taken without an order recorded. Include
tests for: a retry after success, two requests at the same time, and a
failure while saving."

@@ mistakes
### Common mistakes

- **"POST is more secure than GET."** Neither hides anything on the network;
  HTTPS protects both equally. GET puts its data in the URL, which ends up in
  history, logs and shared links, so secrets don't belong there. That is about
  where data is visible, not about the method being secure.
- **"GET can't have side effects."** It can (logging, counting). It must not
  be used to *ask* for a change.
- **"Idempotent means the same response every time."** It means the same
  effect on the server. The second DELETE may answer 404.
- **"PUT is idempotent, so my PUT handler is idempotent."** Only if you write
  it that way. A PUT handler that appends to a list breaks the method's
  promise.
- **"PRG solves duplicate orders."** It solves refresh and back. Double
  submissions and retries need an idempotency key, a unique constraint, or
  both.
- **"Disabling the button after the first click is enough."** It helps, but
  the network can still deliver two requests, and other clients (apps,
  scripts) don't have your button.

@@ check
### Check

@@ c1
Why does the browser warn before refreshing a page that came from a POST?
@@ c1.a
Because POST requests are encrypted.
@@ c1.a.why
Encryption comes from HTTPS and applies to every method equally.
@@ c1.b
Because the browser saw the server create an order.
@@ c1.b.why
The browser can't see what the server does. It only knows the method.
@@ c1.c
Because POST is not a safe method, so repeating it might repeat a change.
@@ c1.c.why
Right. The method's promise is all the browser knows.
@@ c1.d
Because POST responses can't be cached.
@@ c1.d.why
Caching is a separate question. The warning is about repeating an unsafe
action.

@@ c2
A client sends DELETE /orders/17 twice. The first answers 204, the second
404. Is DELETE idempotent here?
@@ c2.a
No: the responses differ.
@@ c2.a.why
Idempotency is about the effect on the server, not the response.
@@ c2.b
Yes: after either one or two requests, order 17 is gone.
@@ c2.b.why
Right. Same effect, so idempotent.
@@ c2.c
Only if the second also answers 204.
@@ c2.c.why
The response code doesn't decide it; the server's state does.
@@ c2.d
DELETE is never idempotent.
@@ c2.d.why
RFC 9110 defines DELETE as idempotent (§9.2.2).

@@ c3
In Post/Redirect/Get, what does the server answer to the POST?
@@ c3.a
200 with the "Thank you" page.
@@ c3.a.why
That is the original problem: refreshing it repeats the POST.
@@ c3.b
303 See Other with a Location header.
@@ c3.b.why
Right. The browser then GETs the order's page.
@@ c3.c
307 Temporary Redirect.
@@ c3.c.why
307 keeps the method, so the browser would POST again.
@@ c3.d
204 No Content.
@@ c3.d.why
That would leave the browser on the form with nothing to show.

@@ c4
Which case does PRG **not** protect against?
@@ c4.a
Refreshing the confirmation page.
@@ c4.a.why
PRG fixes exactly this.
@@ c4.b
Going back and forward through history.
@@ c4.b.why
PRG fixes this too: history holds the GET.
@@ c4.c
A retry after the response was lost on the network.
@@ c4.c.why
Right. The server receives the POST twice; that needs an idempotency key.
@@ c4.d
Bookmarking the confirmation page.
@@ c4.d.why
The bookmark is the order's GET address, which is safe to open.

@@ c5
The same idempotency key arrives with a different amount. What should the
server do?
@@ c5.a
Process it as a new order.
@@ c5.a.why
That defeats the key: one key is one intention.
@@ c5.b
Return the saved response from the first request.
@@ c5.b.why
That would hide a client bug and show the wrong amount.
@@ c5.c
Refuse it as an error.
@@ c5.c.why
Right. A key reused with a different request is a mistake, not a retry.
@@ c5.d
Update the first order to the new amount.
@@ c5.d.why
A retry must never change what already happened.

@@ c6
Which of these must never be done with GET?
@@ c6.a
Searching products.
@@ c6.a.why
Searching only reads, so GET is right.
@@ c6.b
Cancelling an order from a link in an email.
@@ c6.b.why
Right. Link checkers and previews open links by themselves. A cancellation
link should open a page with a button that sends a POST.
@@ c6.c
Showing an order.
@@ c6.c.why
Showing only reads.
@@ c6.d
Loading the next page of results.
@@ c6.d.why
Paging only reads.

@@ drill
### Interview drill

Answer each in your own words, out loud or typed. Then compare with the
model answer.

@@ drill d1
What is the difference between GET and POST?
@@ drill d1.model
GET asks the server to send a resource and promises it is a read: it is a
safe and idempotent method, so browsers, caches and crawlers may repeat it,
prefetch it or cache it freely. Its parameters go in the URL. POST asks the
server to process data sent in the request body, usually creating something;
it is neither safe nor idempotent, so it isn't repeated automatically, and
browsers ask before resending it. Neither is more secure than the other:
HTTPS protects both, though GET's parameters end up in URLs, history and logs,
so sensitive data shouldn't go there. Use GET for reads and POST for actions.

@@ drill d2
What does idempotent mean? Which HTTP methods are idempotent?
@@ drill d2.model
A request is idempotent if sending it many times has the same intended
effect on the server as sending it once. The response can differ (a second
DELETE may return 404), but the server's state is the same. By the HTTP
standard, GET, HEAD, OPTIONS, TRACE, PUT and DELETE are idempotent; POST is
not, and PATCH isn't guaranteed to be. It matters because idempotent requests
can be retried safely after a network failure.

@@ drill d3
How would you stop a customer from being charged twice?
@@ drill d3.model
Several layers. In the browser, Post/Redirect/Get: answer the payment POST
with 303 to a confirmation page, so refresh and back only repeat a GET. On the
server, an idempotency key: the client creates a unique key per checkout and
sends it with the request; the server stores the key with the result, and a
repeat with the same key returns the stored result instead of charging again,
including when a retry arrives while the first is still running. A key reused
with a different body is rejected. Optionally, a unique constraint in the
database on the order's id as a last safety net. Disabling the button helps,
but isn't enough on its own, because retries happen below the interface.

@@ deeper model
### Go deeper

*Optional. What a strong university course adds to this lesson
(`UNIVERSITY.md` §2). Nothing below is needed to finish the lesson.*

**The formal model.** Think of the server's data as a state `s`, and of a
request `r` as a function that turns one state into the next, `s' = r(s)`.
Then the two properties of RFC 9110 are equations:

- **Safe:** `r(s) = s` for every state: the client asks for no change at all.
  RFC 9110 defines it as "essentially read-only" (RFC 9110, §9.2.1).
- **Idempotent:** `r(r(s)) = r(s)` for every state: doing it twice leaves
  what doing it once leaves. RFC 9110: "the intended effect on the server of
  multiple identical requests with that method is the same as the effect for
  a single such request" (RFC 9110, §9.2.2).

Every safe method is idempotent: if `r(s) = s`, then `r(r(s)) = r(s) = s`.
The opposite is false: `DELETE /orders/7` changes the state once and then
changes nothing more, so it is idempotent but not safe.

"Intended effect" matters. A server that logs every request still has
idempotent GETs, because the client never asked for the log line (RFC 9110,
§9.2.2). The property is about what the client requested, not about every
byte the server writes.

**An idempotency key turns any request into an idempotent one.** The server
keeps a table `K` from keys to answers. A request with key `k` becomes:

```
if k in K:  return K[k]                 # a repeat: no new effect
else:       a = process(r); K[k] = a; return a
```

Apply it twice with the same `k` and the second run only reads `K`: the
state after two is the state after one, which is exactly the equation above.
The draft standard adds two cases this simple table gets wrong: the same key
sent with a different body (the server should store a fingerprint of the
body with the key and refuse a mismatch with 422), and a repeat that
arrives while the first is still running (answer 409, never start a second
one) (draft-ietf-httpapi-idempotency-key-header).

**Read the source.** RFC 9110, §9.2.1 and §9.2.2 (about two pages), then the
Idempotency-Key draft's §2.4 to §2.7 (fingerprints, enforcement and errors).

@@ deeper p1
*Routine.* Which of these requests is idempotent but not safe?
@@ deeper p1.a
`GET /orders/7`
@@ deeper p1.b
`DELETE /orders/7`
@@ deeper p1.c
`POST /orders` with the item in its body
@@ deeper p1.d
`PATCH /account` with "add ₹100 to the balance"

@@ deeper p2
*Routine.* A client with no idempotency key sends `POST /orders`. The
connection drops, so it retries; that one times out too, so it retries
again. All three requests reached the server. How many orders exist?

@@ deeper p3
*Harder.* Write the shop's `POST /orders` handler so that requests with the
same `Idempotency-Key` header create one order and get the same answer,
while a new key creates a new order. (It is run in the Sandbox: the same key
twice, then a second key.)

@@ deeper p4
*Hard.* The key table `K` is stored in memory, and the server restarts
between a request and its retry. Using the equation for idempotent, explain
what goes wrong, and what the table must be stored in for the guarantee to
hold.
@@ deeper p4.model
After the restart `K` is empty, so the retry looks new: the server runs
`process` again and the state becomes `r(r(s))` with two orders, not `r(s)`.
The equation only holds if `K[k] = a` survives everything the request's own
effect survives. So the key and its answer must be written to the same
durable store as the order, in the same transaction: either both are saved or
neither is. Then a retry after any crash finds the key exactly when the
order exists.

@@ sources
### Sources

@@ source rfc9110-9
RFC 9110, *HTTP Semantics*, §9 "Methods".
@@ source rfc9110-9.2.1
RFC 9110, §9.2.1 "Safe Methods".
@@ source rfc9110-9.2.2
RFC 9110, §9.2.2 "Idempotent Methods".
@@ source rfc9110-15.4
RFC 9110, §15.4.3 "302 Found", §15.4.4 "303 See Other", §15.4.8 "307
Temporary Redirect".
@@ source idem-draft
IETF HTTPAPI working group, *The Idempotency-Key HTTP Header Field*,
Internet-Draft (draft-ietf-httpapi-idempotency-key-header), work in progress.

---

## Review notes (for the builder, not shown to learners)

- Spike S6 (`RISKS.md`) records each browser's real wording and behaviour,
  top level and in a frame; the `browsers-differ` section and the scene's
  label must match it exactly. The opening quotes Chrome's wording and must
  say so, or be replaced by a description.
- Verify each RFC section number against the RFC text before publishing
  (`LESSON-SPEC.md`, correctness review).
- Check the Idempotency-Key draft's current status and version number.
  (Checked 2026-12-09 for Go deeper: draft -09, November 2026, still an
  Internet-Draft; §2.4 fingerprints, 422 for a key reused with another body,
  409 for a request still being processed.)
- **The AI check's code above is a placeholder written by us to show the
  shape.** Before publishing, generate the real one with a free model using
  the prompt shown, keep it only if it really contains this mistake, and show
  it unchanged (`FEATURES.md`, Part C, 1). If the model's real answer is
  correct, use a weaker prompt the way a beginner would write it, and say so.
- The "crawler wiping data via GET links" claim needs a citable source, or it
  is rewritten as a general warning without claiming an incident.

**Where these stand (P12 build, 2026-12-11):** the built lesson is
`content/engineering/02-http/01-refresh-warning/`.

- Done: the opening describes the dialog instead of quoting Chrome; the
  `browsers-differ` section says what S6 measured (Firefox asks, Chromium and
  WebKit under automation resend; frames differ), and the real-browser step
  quotes Firefox's measured wording; the RFC 9110 sections (9, 9.2.1, 9.2.2,
  15.4) were checked; the crawler claim is now a general warning.
- The AI check now shows a real free model's answer, unchanged (GPT-6 Luna
  through Pollinations, 11 December 2026, with the quick beginner prompt;
  the "production-ready" prompt got a correct answer). The built lesson's
  text is the source of truth for that section; the placeholder code above
  is kept only as the plan's sketch. Published 2026-12-11.


**Go deeper in `lesson.json`** (the schema's `deeper` part, `LESSON-SPEC.md`
§3; added by phase P46 as the example for every lesson):

```json
"deeper": {
  "sources": ["rfc9110-9.2.1", "rfc9110-9.2.2", "idem-draft"],
  "problems": [
    { "id": "p1", "level": "routine", "check": { "type": "choice", "options": ["a", "b", "c", "d"], "answer": "b" },
      "examples": { "pass": ["b"], "fail": ["a", "c", "d"] } },
    { "id": "p2", "level": "routine", "check": { "type": "value", "answer": 3 },
      "examples": { "pass": [3], "fail": [1, 2] } },
    { "id": "p3", "level": "harder", "check": { "type": "run", "engine": "sandbox", "export": "oneOrderPerKey" },
      "examples": { "pass": ["<the key handler of code/server-key.js>"], "fail": ["<the plain handler of code/server.js>"] } },
    { "id": "p4", "level": "hard" }
  ]
}
```

`deeper.ts` exports `oneOrderPerKey(answer, engines)`: it starts the
learner's handler in the Sandbox, sends two requests with one key and one
with another, and passes when the store holds exactly two orders and the
two answers to the repeated key are identical. A working copy of this check
runs on every build in the checker's fixture lesson
(`tests/fixtures/engineering/content/02-http/01-refresh-warning/deeper.ts`).
