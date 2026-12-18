@@ title
What are a client, a server, a request and a database, in plain words?

@@ file pages.js
The shop's pages: small functions that turn data into the HTML you see.
@@ file catalog.js
The items the shop sells and their prices.

@@ question
You open a shop's website on your phone and tap **Pay**. A moment later the
page says "Thank you". Somewhere, an order now exists that didn't exist
before.

What actually happened in that moment, and which programs did the work?

This short lesson gives you the five words the whole course is built on:
**client**, **request**, **server**, **response** and **database**. You will
see each of them working, not just read their definitions.

@@ explore-1
On the stage is a small browser with a shop open in it. Its insides are
open, so you can see what it does. Beside it runs the shop's server, and the
Wire view between them shows every message that passes.

Step through with the step bar under the picture. The browser opens the
shop's **Cart** page. Watch the order things happen in:

1. In the Browser view, the address `https://shop.example/cart` is typed.
2. In the Wire view, a message goes from the browser to `shop.example`.
3. In the Server view, the shop's code runs.
4. A message comes back, and the browser shows the cart.

Try **Why?** on any step to see what caused it.

@@ explain-words
### Four of the five words

Everything you just watched has a name.

- The **[client](#glossary-client)** is the program that asks. Here it is
  the browser. On your phone it might be an app. A client starts every
  conversation.
- The **[request](#glossary-request)** is the message the client sends. It
  says what it wants: here, "get me `/cart`". You saw it travel across the
  Wire view.
- The **[server](#glossary-server)** is a program, usually on another
  computer, that waits for requests and answers them. The shop's server is
  the code on the right of the stage.
- The **[response](#glossary-response)** is the server's answer: here, the
  cart page, which the browser then shows you.

Think of a restaurant: you (the client) hand a written order (the request)
across the counter; the kitchen (the server) prepares it and hands back a
plate (the response). HTTP's standard uses exactly these words for every
exchange on the web (RFC 9110, §3). The comparison stops working in one important place:
a real server answers thousands of people at once, and it forgets you as
soon as it has answered (you will see this later in the lesson).

The three highlighted lines are the server's whole answer to this request.
Click a line to see what it does. For a longer plain-language tour of the
same ideas, read MDN's overview (MDN Web Docs, "An overview of HTTP").

@@ line server.js:1
Brings in two parts of the course's server framework: `server`, which makes a
web server, and `store`, which keeps a list of records.
@@ line server.js:2
Brings in the shop's pages: small functions that turn data into HTML.
@@ line server.js:3
Brings in the catalogue: the items the shop sells and their prices.
@@ line server.js:5
Creates the server: the program that receives requests and decides which
code handles each one.
@@ line server.js:6
Opens the shop's list of orders, kept in the shop's database.
@@ line server.js:8
Says what to do when a request asks for `/cart`: run the code inside.
@@ line server.js:9
Builds the cart page and sends it back as the response.
@@ line server.js:10
Ends the code for `/cart`.
@@ line server.js:12
Says what to do when a request sends an order to `/orders`.
@@ line server.js:13
Reads which item was bought from the request.
@@ line server.js:14
Saves a new order in the database, with its price taken from the shop's own
catalogue.
@@ line server.js:15
Sends back the "Thank you" page as the response.
@@ line server.js:16
Ends the code for `/orders`.
@@ line server.js:18
Hands the server to the course's Sandbox, which runs it.
@@ line server-bug.js:14
The same line as before, with one letter wrong: `prise` instead of `price`.
The catalogue has no `prise`, so this line fails when it runs.

@@ predict-1
Now you press **Pay ₹499**. An order has to be saved somewhere that lasts.
Which programs take part, in which order?
@@ predict-1.a
The browser saves the order in the database, then tells the server.
@@ predict-1.a.why
The browser never touches the shop's database. Only the server can read
and write it; the browser can only send requests to the server and read its
responses.
@@ predict-1.b
Browser → server → database → server → browser.
@@ predict-1.b.why
Right. The browser sends a request; the server's code runs and saves the
order in the database; then the server sends its response back to the
browser.
@@ predict-1.c
The server notices the click and sends the browser a "Thank you" page.
@@ predict-1.c.why
A server cannot see your screen or your clicks. Nothing reaches it until the
client sends a request; it only ever answers.
@@ predict-1.d
The browser sends the order straight to the database.
@@ predict-1.d.why
The website you see is not the database. Between the two sits the server,
the only program that decides what may be saved.

@@ explore-2
Play it through. Watch for three things:

1. The new request in the Wire view. It is a different kind of request: it
   carries data (the item you bought) to `/orders`.
2. The Server view: the shop's code runs, and a new row appears in the
   **orders** store.
3. The response coming back, and the "Thank you" page in the browser.

@@ explain-request
### The fifth word, and what a request carries

The row that appeared is in the **[database](#glossary-database)**: the
place a server keeps what must last after the response is sent. The orders
list is the shop's database here. In real shops it is a database server
(PostgreSQL, MySQL and many others), but the idea is the same: the server
writes to it and reads from it; nothing else does. (Some apps let the client
use a hosted database service directly, with access rules the service
checks for every request. Then that service is playing the server's part.)

Look at what the request carried:

- a **[URL](#glossary-url)**, `https://shop.example/orders`: which server
  (`shop.example`) and which thing on it (`/orders`);
- a **method**: `GET` for the cart (asking for something), `POST` for the
  order (sending something to be processed);
- a **body**, only on the POST: the data, here `item=book`.

And the response carried a **[status code](#glossary-status-code)**, a
number saying how it went: `200 OK` means "done, here is the page". You
will meet many more in Module 2.

In the code, lines 12 to 16 are the server's answer to the order. Line 14 is
the one that writes to the database.

@@ predict-2
You paid. Now you open the **Cart** page again. Counting from the very
first time you opened the cart, how many requests has your browser sent?

@@ explain-memory
### Every visit is a new request

Three: the cart, the order, and the cart again. The browser asks again every
time. (It may keep its connection to the shop open for the next request, as
the next lesson shows, but every page is still a new request and a new
response. A browser may also reuse a copy of a page it saved earlier, which
Module 2 explains; this shop's pages don't allow that, so every page is asked
for again.)

Look at the Server view: the server handled three separate requests. After
each response, it forgot the conversation: HTTP calls this being
*stateless*. What it remembers lives only in
the database: the order is still there, because it was written there. This
is why the database matters. A server can restart, and your order is still
safe; anything the server kept only in its own memory would be gone.

(How a server *does* recognise you on your next request, with cookies, is
lesson 02-05.)

@@ break-1
### Break it

Someone edits the server and makes a typing mistake on line 14: `prise`
instead of `price`. Nothing else changes.

Before you play it, decide: when you press **Pay**, which of the five parts
is broken? What will the browser show?

Play the story. The request goes out exactly as before. The server's code
runs, reaches line 14 and fails: there is no `catalog.prise`. The server
answers with status **500 Internal Server Error**, which means the server
met an unexpected problem that stopped it from handling the request
(RFC 9110, §15.6.1). No row is added to the database.

The client is fine, the request is fine, and the database is fine. The
fault is in the server's code. When a website shows an error page, the first
question is always: which part failed? You will answer it with much better
tools in Module 4.

@@ mistakes
### Common mistakes

- **"The website is one thing."** Even the smallest shop is at least a
  client, a server and a database, usually on different computers.
- **"The server knows who I am."** It knows only what each request tells it.
- **"The browser is the internet."** The browser is one client. Apps,
  scripts and other servers are clients too, and they send the same kinds of
  requests.
- **"Refreshing makes the server send the page again by itself."** The
  server never sends anything on its own. Refreshing makes the browser send a
  new request.

@@ check
### Check

@@ c1
A phone app shows your bank balance. Which part keeps the balance safely
after you close the app?
@@ c1.a
The app on your phone.
@@ c1.a.why
The app shows the balance, but it is a client: it asks for the balance each
time.
@@ c1.b
The request.
@@ c1.b.why
A request is a message. It is gone once it has been answered.
@@ c1.c
The bank's database.
@@ c1.c.why
Right. The bank's server reads the balance from its database for every
request.
@@ c1.d
The response.
@@ c1.d.why
The response carries a copy of the balance to the app. It is not where the
balance is kept.

@@ c2
Which part starts every conversation on the web?
@@ c2.a
The client, by sending a request.
@@ c2.a.why
Right. A server only answers requests.
@@ c2.b
The server, by sending a page.
@@ c2.b.why
A server waits for requests; it never starts the conversation.
@@ c2.c
The database, when data changes.
@@ c2.c.why
The database only answers its own server.
@@ c2.d
Whichever is faster.
@@ c2.d.why
There is no race: the client always asks first.

@@ c3
What must every response have?
@@ c3.a
A web page.
@@ c3.a.why
Many responses carry data, an image or nothing at all.
@@ c3.b
A database row.
@@ c3.b.why
Most responses change nothing in a database.
@@ c3.c
The client's password.
@@ c3.c.why
Responses carry nothing of the sort.
@@ c3.d
A status code saying how it went.
@@ c3.d.why
Right. Every response carries a status code, such as `200 OK` or
`500 Internal Server Error`.

@@ c4
A shop shows "500 Internal Server Error" after you press Pay. Which part
failed?
@@ c4.a
Your browser.
@@ c4.a.why
The browser did its job: it sent the request and showed the answer.
@@ c4.b
The server, while handling your request.
@@ c4.b.why
Right. Status 500 is the server saying it failed.
@@ c4.c
Your request was lost.
@@ c4.c.why
A lost request gets no response at all, not a 500.
@@ c4.d
The internet.
@@ c4.d.why
The response arrived, so the network worked.

@@ drill
### Drill

Answer in your own words. There is a model answer to compare with.

@@ drill d1
You send a message on WhatsApp and your friend receives it. Explain what
happens, using the words client, server, request, response and database.
@@ drill d1.model
My phone's WhatsApp app is a client. It sends a request carrying my
message to WhatsApp's servers. A server stores the message in a database
until my friend's phone can receive it, and sends my app a response saying
it was received (the first tick). My friend's app, another client, asks the
server for new messages with its own requests, and gets my message in a
response. The two phones never talk directly; the server and its database
sit between them.

@@ drill d2
What is the difference between a server and a database?
@@ drill d2.model
A server is a program that receives requests and runs code to answer them.
A database is where a server keeps data that must last after a response,
such as orders or messages. The server reads and writes the database; the
client never talks to the database directly. If the server restarts, what is
in the database is still there.

@@ deeper model
### Go deeper

*Optional. What a strong university course adds to this lesson. Nothing
below is needed to finish the lesson.*

**The formal model.** HTTP's standard describes every exchange the same way:
a client sends a request message (a method, a target and fields, and
sometimes content) over a connection; a server answers with a response
message (a status code, fields and sometimes content). The words *client*
and *server* name roles in one exchange, not kinds of computer: a program
that answers requests can be the client of another server a moment later,
for example when the shop's server asks a payment company to charge a card
(RFC 9110, §3). The standard's own example of one exchange is in its
section on an example message exchange (RFC 9110, §3.9).

**Primary source.** RFC 9110, *HTTP Semantics*, §3 "Terminology and Core
Concepts".

@@ deeper p1
*Routine.* The shop's server asks a payment company's server to charge a
card. In that exchange, which program is the client?
@@ deeper p1.a
The shop's server.
@@ deeper p1.b
The payment company's server.
@@ deeper p1.c
The customer's browser.
@@ deeper p1.d
There is no client between two servers.
@@ deeper p2
*Routine.* The shop's server restarts. What is still there afterwards?
@@ deeper p2.a
The requests that were in progress.
@@ deeper p2.b
Everything the server kept in its own memory.
@@ deeper p2.c
The orders in the database.
@@ deeper p2.d
Nothing at all.
@@ deeper p3
*Harder.* A notes app on your phone works without the internet and syncs
when you are back online. Draw (or list) its client, server, requests,
responses and databases. How many databases are there?
@@ deeper p3.model
There are two databases. The app (the client) keeps the notes in a small
database on the phone, so it works offline. When it is online again it
sends requests carrying the changes to the server, which saves them in its
own database and sends back, in its responses, the changes made on other
devices. The phone's database is a copy that must be brought into step with
the server's; doing that correctly when both changed the same note is a real
problem, met again in Module 10.

@@ sources
### Sources

@@ source rfc9110-3
RFC 9110, *HTTP Semantics*, §3 "Terminology and Core Concepts".
@@ source rfc9110-3.9
RFC 9110, §3.9 "Example Message Exchange".
@@ source rfc9110-15.6.1
RFC 9110, §15.6.1 "500 Internal Server Error".
@@ source mdn-overview
MDN Web Docs, "An overview of HTTP".
