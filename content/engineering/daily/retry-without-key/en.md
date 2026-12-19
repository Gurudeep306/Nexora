@@ title
Charged {total} times

@@ case
An old version of our phone app has no `Idempotency-Key`: when an answer is
lost, it simply sends the payment again. Last night a customer paid for
{itemName}, the answer was lost, and the app retried {retries} times before
an answer came back. The shop runs its first server, which makes an order
for every payment it receives. How many orders does the customer have now?

@@ a
1: the customer only pressed Pay once.
@@ a.why
The server never sees the button. It sees requests, and every retry is a
new payment request.

@@ b
{total}: the first request and every retry.
@@ b.why
Right. All of them arrived; the answers were lost on the way back. This
server makes an order for each POST it receives.

@@ c
{retries}: one for each retry.
@@ c.why
The first request arrived too. Only its answer was lost.

@@ d
0: a payment whose answer is lost is undone.
@@ d.why
Nothing undoes it. A lost answer says nothing about whether the request
arrived, and here every one did.

@@ explain
A lost answer is the hard case: the client can't tell whether the request
arrived. Retrying a POST is only safe when the server can recognise a
repeat, which is what an idempotency key is for. Without one, every retry
is a new order and a new charge.
