@@ title
{refreshes} refreshes after paying

@@ case
The shop now answers the payment with `303 See Other` and the order's
address, so the browser opens the order page with a GET (Post/Redirect/Get).
A customer pays for {itemName} and then refreshes the order page
{refreshes} times. How many orders does the customer have?

@@ a
1: each refresh repeats only the GET of the order page.
@@ a.why
Right. After the redirect the page came from a GET, so a refresh asks for
the order again and changes nothing.

@@ b
{refreshes}: one for each refresh.
@@ b.why
That would need each refresh to send the payment again. After the redirect
the browser repeats the GET, not the POST.

@@ c
{total}: the payment and one for each refresh.
@@ c.why
That is what happened before the redirect, when the "Thank you" page came
from the POST itself.

@@ d
0: the redirect cancels the payment.
@@ d.why
The order is made before the redirect is sent. The 303 only says where to
look at it.

@@ explain
Post/Redirect/Get makes the page the customer sees come from a GET, so
refresh, back and bookmarks repeat a read. It does not protect against a
retry of the POST itself, which still needs an idempotency key.
