@@ placement
Already know how a request travels from the browser to the server and back? Answer these six questions. Get five right and each lesson of this module opens with its worked steps folded; the predictions, the check and the drill stay.

@@ q1
Who sends the first message when you open a page?
@@ q1.a
The server, when it notices you typed its address.
@@ q1.a.why
A server waits; it cannot know you want something until a request arrives.
@@ q1.b
The database, which pushes the page to the browser.
@@ q1.b.why
The database answers only the server; it never talks to the browser.
@@ q1.c
The browser, by sending a request.
@@ q1.c.why
Right: the client always speaks first, and the server answers each request with one response.
@@ q1.d
Nobody: the page is already on your computer.
@@ q1.d.why
Only a cached copy is; the first visit has to ask the server.

@@ q2
A shop's server keeps orders in a database. You pay, then open your cart again. What does opening the cart send?
@@ q2.a
A new request; the server reads the database again to answer it.
@@ q2.a.why
Right: every page you open is its own request, and the server looks the data up each time.
@@ q2.b
Nothing; the browser remembers the cart from the payment.
@@ q2.b.why
The browser only shows answers; the cart lives on the server.
@@ q2.c
The payment again, so the server can rebuild the cart.
@@ q2.c.why
Opening a page is a GET; it repeats no payment.
@@ q2.d
A message straight to the database.
@@ q2.d.why
The browser never talks to the database; the server stands between them.

@@ q3
The server's code has a typo and throws an error while answering. Which status code does the browser most likely get?
@@ q3.a
200 OK
@@ q3.a.why
200 means the request worked; a thrown error did not.
@@ q3.b
404 Not Found
@@ q3.b.why
404 means there is nothing at that address; here the address was fine.
@@ q3.c
400 Bad Request
@@ q3.c.why
400 blames the request; the fault here is in the server's own code.
@@ q3.d
500 Internal Server Error
@@ q3.d.why
Right: a 5xx code says the server failed, and 500 is the general one.

@@ q4
In what order does a browser's first visit to https://shop.example happen?
@@ q4.a
TLS, then DNS, then TCP, then the request.
@@ q4.a.why
TLS runs inside a TCP connection, and TCP needs an address first.
@@ q4.b
DNS, then TCP, then TLS, then the request.
@@ q4.b.why
Right: find the address, connect, secure the connection, then ask.
@@ q4.c
The request, then DNS, then TCP.
@@ q4.c.why
A request needs a connection to travel on, and a connection needs an address.
@@ q4.d
DNS, then the request, then TCP.
@@ q4.d.why
The request travels on the connection, so TCP must come before it.

@@ q5
You open a second page on the same site a moment later. Which steps can the browser skip?
@@ q5.a
None; every page repeats DNS, TCP and TLS.
@@ q5.a.why
Browsers keep both the address and the connection for a while.
@@ q5.b
Only the request; the server sends the page by itself.
@@ q5.b.why
The server only ever answers a request.
@@ q5.c
DNS, TCP and TLS, by reusing the remembered address and the open connection.
@@ q5.c.why
Right: only waiting for the answer and downloading it remain.
@@ q5.d
The download, because the page is the same.
@@ q5.d.why
A different page has different content to download.

@@ q6
A page takes 900 ms to load. The timing shows 30 ms DNS, 40 ms TCP, 40 ms TLS, 760 ms waiting and 30 ms download. Where is the time going?
@@ q6.a
The network: the connection is too slow.
@@ q6.a.why
Connecting took 110 ms in all; most of the time comes later.
@@ q6.b
The server: it takes 760 ms before the first byte of the answer.
@@ q6.b.why
Right: waiting is the time between sending the request and the answer starting, so the server's work is the slow part.
@@ q6.c
The download: the page is too big.
@@ q6.c.why
The download took only 30 ms.
@@ q6.d
DNS: the name lookup is slow.
@@ q6.d.why
The lookup took 30 ms, a small share.
