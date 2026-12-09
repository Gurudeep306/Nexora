@@ placement
Pass and each lesson of this module folds its worked steps; predictions, the AI check, the check and the drill stay.

@@ q1
Which method may change data on the server?
@@ q1.a
POST
@@ q1.a.why
POST asks the server to act on what it sends.
@@ q1.b
GET
@@ q1.b.why
GET is a safe method: it only asks for a page.

@@ q2
What does a 303 answer tell the browser?
@@ q2.a
The page is gone for good.
@@ q2.a.why
That is 410 Gone.
@@ q2.b
Load another address with GET.
@@ q2.b.why
Right: 303 See Other sends the browser to another address, fetched with GET.

@@ q3
You refresh a page that a POST produced. What happens?
@@ q3.a
The page loads again silently.
@@ q3.a.why
Loading it again means sending the POST again, so browsers ask first.
@@ q3.b
The browser shows the cached page.
@@ q3.b.why
The answer to a POST is not reused for a refresh.
@@ q3.c
The browser asks before sending the form again.
@@ q3.c.why
Right: repeating a POST could repeat what it did.
