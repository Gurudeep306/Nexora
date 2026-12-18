@@ title
Why does refreshing a payment page warn you?

@@ question
You pay, the thank-you page loads, and refreshing it makes the browser stop and ask.

@@ explore-1
Press Pay and watch the request travel to the server.

@@ label scene.order.pay
Pay

@@ predict-1
You refresh the thank-you page. What does the browser do?

@@ predict-1.a
Loads it again without asking.
@@ predict-1.a.why
That page answered a POST, so loading it again means sending the POST again.
@@ predict-1.b
Asks before sending the form again.
@@ predict-1.b.why
Right: repeating a POST could repeat the order.

@@ explain-1
A POST asks the server to act, so it is not a safe method (RFC 9110, §9.2.1).

@@ be-1
Now you are the server. The browser asks for the cart and then sends the order: build each answer yourself, and watch the browser react to exactly what you send.

@@ line server.js:1
Brings in the course's small server framework.
@@ line server.js:2
Makes the shop's app.
@@ line server.js:3
Runs this function for each POST to /orders.
@@ line server.js:4
Answers the browser.
@@ line server.js:5
Ends the handler.
@@ line server.js:6
Runs this function for each GET of /cart.
@@ line server.js:7
Sends the cart page: a form that POSTs to /orders.

@@ file pages.js
The shop's pages.

@@ ai-check
An assistant wrote this handler and said it is safe to call twice. Where is the mistake?

@@ ai-check.a
The handler answers with res.send.
@@ ai-check.a.why
Answering is fine; the reply is not what repeats the order.
@@ ai-check.b
The claim that a second POST does no harm.
@@ ai-check.b.why
Right: each POST runs the handler again, so a second one could place a second order.

@@ ai-check.answer
A POST is not idempotent unless the server makes it so, for example with an idempotency key.

@@ ai-check.prompt
Ask: "What happens if this request is sent twice? Show me with a test."

@@ check
Check what you saw.

@@ c1
Which method asks the server to change something?
@@ c1.a
POST
@@ c1.a.why
POST submits data for the server to act on.
@@ c1.b
GET
@@ c1.b.why
GET only asks for a page.

@@ drill
Say it aloud.

@@ drill d1
Why does a browser ask before resending a POST?
@@ drill d1.model
Because a POST may change something on the server, and sending it twice could do it twice.

@@ sources
Sources.

@@ source rfc9110-9.2.1
RFC 9110, §9.2.1 "Safe Methods".

@@ deeper model
A method is safe when the server's state after it is the state before it, and idempotent when doing it twice leaves the same state as doing it once.

@@ deeper p1
Which method is safe?
@@ deeper p1.a
GET
@@ deeper p1.b
POST

@@ deeper p2
A POST and two retries all reach a server with no idempotency key. How many orders are there?

@@ deeper p3
Write a handler that creates one order per idempotency key.

@@ deeper p4
Why does the stored key also keep a fingerprint of the request body?
@@ deeper p4.model
So that the same key sent with a different body is refused as a mistake instead of being answered as a repeat.
