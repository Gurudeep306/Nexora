@@ title
One payment, {total} requests

@@ case
Our phone app sends each payment with an `Idempotency-Key` header and, when
an answer is lost, sends the same request again with the same key. Last
night a customer's connection kept dropping: the app sent the payment for
{itemName} once and then {retries} more times, always with the same key. The
shop runs the version of the server that stores each key with its order.
How many orders does the customer have now?

@@ a
1: every retry with the same key gets the first order back.
@@ a.why
Right. The first request stores the key with its order. Each retry finds
the key and is sent to that order, so nothing new is made.

@@ b
{total}: one for each request that arrived.
@@ b.why
That is what a server without keys does. This one looks the key up before
it makes an order.

@@ c
{retries}: one for each retry.
@@ c.why
The first request made an order too, and the retries made none.

@@ d
0: a retried payment is refused.
@@ d.why
Nothing is refused. Retries are sent to the order the first request made.

@@ explain
An idempotency key turns "send it again" into "give me the same result
again". The server stores the key with the order it made, in the same step,
and a request with a key it has already seen gets that order instead of a
new one. That is why the app may retry as often as the network needs.
