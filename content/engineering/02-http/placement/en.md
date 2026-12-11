@@ placement
Already know HTTP well? Answer these six questions. Get five right and each lesson of this module opens with its worked steps folded; the predictions, the AI check, the check and the drill stay.

@@ q1
You refresh a page that was the answer to a form's POST. What does the browser do first?
@@ q1.a
Loads the page again from its cache, sending nothing.
@@ q1.a.why
A refresh repeats the request that made the page; for a POST that means sending the form again.
@@ q1.b
Makes you aware that it would send the form again, before sending it.
@@ q1.b.why
Right: POST is not a safe method, so repeating it could repeat an action.
@@ q1.c
Sends the POST again at once, without asking.
@@ q1.c.why
Some automated browsers do, but a browser should make you aware before repeating an unsafe request.
@@ q1.d
Turns the POST into a GET.
@@ q1.d.why
A refresh repeats the request as it was; only some redirects change the method.

@@ q2
Which method is idempotent but not safe?
@@ q2.a
GET
@@ q2.a.why
GET is safe, and so also idempotent.
@@ q2.b
POST
@@ q2.b.why
POST is neither safe nor idempotent.
@@ q2.c
DELETE
@@ q2.c.why
Right: it changes the server once, and repeating it changes nothing more.
@@ q2.d
HEAD
@@ q2.d.why
HEAD is safe, like GET.

@@ q3
A form's POST is answered with 307 and a new Location. What does the browser send next?
@@ q3.a
The same POST, with the same body, to the new address.
@@ q3.a.why
Right: 307 keeps the method and the body.
@@ q3.b
A GET to the new address.
@@ q3.b.why
That is what 303 asks for.
@@ q3.c
Nothing until you confirm.
@@ q3.c.why
Browsers follow redirects without asking.
@@ q3.d
A POST with an empty body.
@@ q3.d.why
307 keeps the body as well as the method.

@@ q4
A response says `Cache-Control: no-cache`. What may the browser's cache do with it?
@@ q4.a
Nothing: it must not store it.
@@ q4.a.why
That is no-store.
@@ q4.b
Use it freely for the next hour.
@@ q4.b.why
No lifetime is given, and no-cache forbids using it unchecked.
@@ q4.c
Store it, but never show it again.
@@ q4.c.why
It may be shown again once the server confirms it.
@@ q4.d
Store it, and check with the server before each use.
@@ q4.d.why
Right: no-cache means "validate first".

@@ q5
A cookie is set with `HttpOnly`. What does that change?
@@ q5.a
It is sent only over HTTPS.
@@ q5.a.why
That is Secure.
@@ q5.b
Page scripts can't read it, though it is still sent with requests.
@@ q5.b.why
Right: HttpOnly hides it from document.cookie.
@@ q5.c
It is never sent to other sites.
@@ q5.c.why
That is SameSite's job.
@@ q5.d
It expires when the tab closes.
@@ q5.d.why
That depends on Expires and Max-Age.

@@ q6
A page on one site calls fetch() to another site's API with a JSON body. Why does the browser send an OPTIONS request first?
@@ q6.a
To check that the API is online.
@@ q6.a.why
The preflight asks for permission, not health.
@@ q6.b
To fetch the API's cookies.
@@ q6.b.why
A preflight carries no cookies.
@@ q6.c
To ask the API whether it allows this cross-origin request before sending it.
@@ q6.c.why
Right: a JSON body makes it a non-simple request, so CORS asks first.
@@ q6.d
Because fetch() always sends OPTIONS before POST.
@@ q6.d.why
Only cross-origin requests that aren't "simple" are preflighted.
