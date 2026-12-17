@@ title
A payment with no key

@@ case
The shop's server stores an `Idempotency-Key` with each order. A test
script sends a payment for {itemName} but forgets the `Idempotency-Key`
header. What does the server answer?

@@ a
303 See Other, to the new order.
@@ a.why
That is the answer to a payment with a key. This server makes no order
without one.

@@ b
400 Bad Request: the key is required.
@@ b.why
Right. Without a key the server could not recognise a retry, so it refuses
the payment instead of risking a duplicate.

@@ c
200 OK, with the "Thank you" page.
@@ c.why
That was the first server's answer, before keys and the redirect.

@@ d
409 Conflict.
@@ d.why
409 fits a key that is already being used by another request. Here there is
no key at all.

@@ explain
When retries must be safe, a payment without a key is refused with
`400 Bad Request` before anything is stored. Refusing early is cheaper than
cleaning up a duplicate charge later.
