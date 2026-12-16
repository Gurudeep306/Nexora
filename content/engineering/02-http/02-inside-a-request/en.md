@@ title
What is actually inside a request and a response?

@@ file pages.js
The shop's pages: small functions that turn data into the HTML you see.
@@ file catalog.js
The items the shop sells and their prices.

@@ question
Your browser just asked the shop for its cart page, and the page arrived.
Between the two, the browser sent the shop a message and the shop sent one
back.

What exactly did the browser send? Not "a request for the cart": every
line, every character, every byte. And what exactly came back?

By the end of this lesson you will be able to read any HTTP/1.1 message line
by line, write one by hand that a server accepts, say which fields a request
must have and why, and work out a body's length in bytes, which is not the
same as its length in letters.

@@ predict-1
Before you look: how many lines long is the request the browser sends for
the cart page?

@@ predict-1.a
One line: the address, `https://shop.example/cart`.
@@ predict-1.a.why
The address is only part of it. The request also says which method it uses,
which version of HTTP it speaks, which site it is for, and what kinds of
answer the browser can read, each on its own line.
@@ predict-1.b
A few lines, ending with an empty line.
@@ predict-1.b.why
Right. A first line, a few header lines, and an empty line that says "the
header ends here". A GET carries nothing after it.
@@ predict-1.c
Hundreds of lines: the request carries the page.
@@ predict-1.c.why
The page travels the other way, in the answer. The request only asks for it,
so it is short.
@@ predict-1.d
None: requests are binary, not lines of text.
@@ predict-1.d.why
That is true of HTTP/2 and HTTP/3, which pack the same fields into binary
frames. HTTP/1.1, which this lesson reads and which every server still
understands, writes them as lines of text. Either way, the fields are the
same.

@@ explore-1
The stage shows the **message view**: the exchange written out exactly as
HTTP/1.1 puts it on the wire, with every part labelled. Every HTTP message,
in any version, has the same parts: a start, fields, and content (RFC 9110,
§6). On the left is the
request the browser sent; on the right is the shop's answer.

Read the request from the top:

1. The first line, `GET /cart HTTP/1.1`. The labels under it name its three
   words.
2. Three lines of the form `Name: value`.
3. An empty line.
4. Nothing after it.

Then read the answer the same way, and find the line that says how long the
page is.

@@ explain-start
### The first line

Every HTTP message starts with one line that says what it is.

A request starts with its **request line**: three words with one space
between each (RFC 9112, §3).

- **The method**, `GET`: what kind of action the request asks for. You met
  methods in the last lesson. They are case-sensitive: `get` is not `GET`.
- **The target**, `/cart`: which resource on the site it is about, usually
  the path and query of the address. The site's name is not here; that has a
  line of its own.
- **The version**, `HTTP/1.1`: which version of the protocol the message is
  written in.

A response starts with its [status line](#glossary-status-line): the
version, a three-digit **status code**, and a **reason phrase**,
`HTTP/1.1 200 OK` (RFC 9112, §4). The code is for programs: 200 means the
request worked, 404 that there is nothing at that target, 400 that the
request was badly formed. The reason phrase is for people reading the
message. Programs must not rely on it, and HTTP/2 does not send it at all.

@@ explain-fields
### The fields

After the first line come the [header fields](#glossary-header-field), one
per line: a name, a colon, and a value (RFC 9110, §5). They
describe the message.

The browser's request has three:

- **Host: shop.example** names the site the request is for. One server, at
  one address, often runs many sites, so the target `/cart` alone could mean
  any of their carts. HTTP/1.1 requires this field in every request.
- **User-Agent** names the program that sent the request. Real browsers send
  a long string here; this model sends `NexoraBrowser/1.0`.
- **Accept** says which kinds of answer the browser can read, most wanted
  first: HTML here, with `q=` weights after the semicolons.

The answer has two:

- **[Content-Type](#glossary-content-type): text/html; charset=utf-8** says
  how to read what follows: as an HTML page, in UTF-8 text.
- **[Content-Length](#glossary-content-length): 426** says how many bytes of
  content follow the empty line, so the reader knows where the message ends.

Field names are not case-sensitive: `host`, `Host` and `HOST` are the same
field (RFC 9110, §5). Then comes the empty line, which ends the fields,
and after it the content, if there is any (RFC 9112, §2).

A real browser sends more fields than these, such as Accept-Language,
Accept-Encoding and Cookie, and the same three rules apply to all of them.

@@ predict-2
Now you delete the `Host` line from the browser's request and send the rest
to the shop's server, exactly as it is. What does the server answer?

@@ predict-2.a
200 OK and the cart: the connection already goes to the shop.
@@ predict-2.a.why
The connection does go to the shop's server, but HTTP/1.1 makes Host
required, and a server must refuse a request without it.
@@ predict-2.b
404 Not Found: without Host the server cannot find /cart.
@@ predict-2.b.why
A server never gets as far as looking for /cart. It refuses the message as
badly formed first.
@@ predict-2.c
400 Bad Request.
@@ predict-2.c.why
Right. The request is not a valid HTTP/1.1 request, so the server refuses
it before any of the shop's code runs.
@@ predict-2.d
Nothing: the browser refuses to send it.
@@ predict-2.d.why
Here no browser builds the message; you typed it, and it is sent exactly as
written. Whether it is valid is for the server to decide.

@@ explain-host
### Host is required

400 Bad Request. The standard leaves the server no choice: an HTTP/1.1
request without a Host line, or with two, must be answered with 400 (RFC
9112, §3.2).

Look at the second exchange. The answer has no content, and the Why panel
names the rule. The shop's own code never ran: the part of the server that
reads HTTP refused the message before handing anything to it.

The reason is the one you just read. Thousands of sites can share one
server and one IP address, and the target `/cart` doesn't say whose cart.
HTTP/1.0 did not require Host, so a site that wanted to be sure of being
found needed its own IP address. HTTP/1.1 made Host required, and a server
picks the site from it.

@@ explore-2
### Send your own

Under the stage is the request the browser sent, in a box you can edit.
Change it and press **Send to shop.example**: it goes to the shop exactly as
you typed it, and the stage shows the server's answer. Try these, one at a
time, and press **Back to the browser's request** between them:

1. Delete the `Host` line. (400, as you predicted.)
2. Write `get` instead of `GET`. (The shop has no `get` route: methods are
   case-sensitive, so the answer is 404.)
3. Write `hOsT` instead of `Host`. (200: field names are not.)
4. Add a field of your own, such as `X-Hello: hi`. (200: a server ignores
   fields it doesn't know.)
5. Change `HTTP/1.1` to `HTTP/2.0`. (505: HTTP/2 isn't written as text.)
6. Put a space before a colon: `Host : shop.example`. (400: a field name
   ends at the colon, with no space before it.)

@@ indepth http2
### HTTP/2 and HTTP/3: the same message, packed

Most browsers talk to big sites over HTTP/2 or HTTP/3. Neither writes lines
of text. HTTP/2 packs the same fields into binary frames and compresses them
(RFC 9113). The request line turns into fields of its own, called
pseudo-header fields: `:method`, `:scheme`, `:authority` (which plays Host's
part) and `:path` (RFC 9113, §8.3). Field names must be lower case.

What a request *means* did not change: the methods, the status codes and
what each field means are defined once, in RFC 9110, for every version. That's why this
lesson reads HTTP/1.1. It is the version you can read and type by hand, and
what you learn from it carries over to the others.

@@ explain-body
### The content, and how to read it

The cart request had nothing after the empty line. A request that sends data
does. Step through the stage: first you press **Pay** on the cart page, then
the page's own code places a second order with `fetch()`.

- The form sends `item=book`, with
  `Content-Type: application/x-www-form-urlencoded`. That is the form
  format: `name=value` pairs joined by `&`, with anything unusual escaped as
  `%` and two hexadecimal digits.
- The page's code sends the same order as JSON, `{"item":"book"}`, with
  `Content-Type: application/json`.

Both reach the same line of the shop's code, `req.body.item`, and both make
an order for a book. The server could read each one only because
Content-Type told it how (RFC 9110, §8.3). The content itself is only bytes:
nothing in `{"item":"book"}` says "I am JSON".

Each request also carries **Content-Length**: 9 bytes for the form, 15 for
the JSON. The browser counts it.

@@ predict-3
The page sends a form whose content is `item=book&qty=2`. What must its
`Content-Length` be? (Type a number.)

@@ predict-4
Now the page sends `{"item":"book","note":"धन्यवाद"}` as JSON. You can
count 32 characters in it, if you count the way most programs do. What must
its `Content-Length` be?

@@ predict-4.a
32: one for each character.
@@ predict-4.a.why
Content-Length counts bytes, not characters. Each English letter here is
one byte, but each character of धन्यवाद is three.
@@ predict-4.b
46.
@@ predict-4.b.why
Right. The 25 characters outside the Hindi word are one byte each, and the
seven characters of धन्यवाद are three bytes each in UTF-8: 25 + 21 = 46.
@@ predict-4.c
11: the two values, `book` and `धन्यवाद`.
@@ predict-4.c.why
Every byte after the empty line counts: the braces, quotes, colons, commas
and names too.
@@ predict-4.d
It can't be known before sending; the server measures it.
@@ predict-4.d.why
The sender knows exactly which bytes it sends, so it can count them. The
server needs the number *before* it reads the content, to know where the
content ends.

@@ explain-bytes
### Content-Length counts bytes

15 for the form: `item=book&qty=2` is 15 characters, and every one of them
is a single byte. For the JSON with a Hindi note, 46.

Content-Length is "a decimal non-negative integer number of octets" (RFC
9110, §8.6). An octet is a byte. Text is turned into bytes by its encoding,
here UTF-8, which uses one byte for each English letter and digit, two for
most European letters, three for Devanagari, and four for emoji. The word
धन्यवाद looks like five letters, is seven characters (the virama ् and the
vowel sign ा are characters of their own), and is 21 bytes.

So a program that sets Content-Length from a string's length in characters
is right for English and wrong for Hindi. If the number is too small, the
server stops reading early and the rest of the content is left over. If it
is too large, the server waits for bytes that never come; when it gives up,
it must treat the message as incomplete and close the connection (RFC 9112,
§6.3). The shop's server first answers 408 Request Timeout. You can try both
in **Send your own**.

@@ break-1
### Break it: JSON labelled as a form

The page's code sends the order as JSON, `{"item":"book"}`, but its
Content-Type still says `application/x-www-form-urlencoded`, left over from
the form. Before you step through it: what will the shop save?

Watch the orders store on the server. The shop reads the content as a form,
so it finds one oddly named field, `{"item":"book"}`, with no value, and no
field called `item`. Line 13 gets nothing. Line 14 saves an order anyway: no
item, and a price of `null`. The "Thank you" page even confirms it: "Order 1
is placed: undefined".

Nothing crashed and the answer was 200. The label was wrong, and the server
believed it.

@@ line server.js:1
Brings in two parts of the course's server framework: `server`, which makes a
web server, and `store`, which keeps a list of records in memory.
@@ line server.js:2
Brings in the shop's pages: small functions that turn data into HTML.
@@ line server.js:3
Brings in the catalogue: the items the shop sells and their prices.
@@ line server.js:5
Creates the server: an object that receives requests and decides which code
handles each one.
@@ line server.js:6
Opens the shop's list of orders.
@@ line server.js:8
Registers a handler for **GET** requests to `/cart`.
@@ line server.js:9
Builds the cart page and sends it back, with `Content-Type: text/html` and
the page's length in bytes.
@@ line server.js:10
Ends the GET handler.
@@ line server.js:12
Registers a handler for **POST** requests to `/orders`. By the time it runs,
the framework has already read the content the way Content-Type said.
@@ line server.js:13
Reads the `item` field from the content. With the wrong label, there is no
such field, so `item` is empty.
@@ line server.js:14
Saves an order with whatever `item` holds, without checking it. The price
comes from the catalogue, which has no price for nothing, so it is `null`.
@@ line server.js:15
Sends the "Thank you" page for the order it saved.
@@ line server.js:16
Ends the POST handler.
@@ line server.js:18
Makes the app available to the course's Sandbox, which runs it.

@@ fix-1
### Fix: read only what you can, and check what you read

A server cannot trust a label, or anything else that arrives in a request.
The fixed shop, below, does two things before it saves anything:

1. It reads only the two formats it understands. Any other Content-Type gets
   **415 Unsupported Media Type** (RFC 9110, §15.5.16): "I can't read this".
2. It checks the order against the catalogue. An order that names no item
   the shop sells gets **400 Bad Request**: "I read it, and it's wrong".

Step through the stage. The mislabelled order gets a 400 and nothing is
saved; the same order labelled as JSON is saved as before.

@@ line server-check.js:1
Brings in the server framework, as before.
@@ line server-check.js:2
Brings in the shop's pages.
@@ line server-check.js:3
Brings in the catalogue.
@@ line server-check.js:5
Creates the server.
@@ line server-check.js:6
Opens the list of orders.
@@ line server-check.js:7
The two formats this handler can read: a form, and JSON.
@@ line server-check.js:9
The cart page, as before.
@@ line server-check.js:10
Builds and sends the cart page.
@@ line server-check.js:11
Ends the GET handler.
@@ line server-check.js:13
The POST handler for orders.
@@ line server-check.js:14
Reads the Content-Type field and keeps only the format's name, dropping
parameters such as `; charset=utf-8`. Format names are not case-sensitive,
so it compares them in lower case.
@@ line server-check.js:15
A format the handler can't read is refused with 415 before anything else
happens.
@@ line server-check.js:16
Reads the item from the content.
@@ line server-check.js:17
Looks the item up in the catalogue. If the shop doesn't sell it (or the
order names nothing at all), the request is refused with 400 and nothing is
saved.
@@ line server-check.js:18
Saves the order, with the catalogue's price.
@@ line server-check.js:19
Sends the "Thank you" page.
@@ line server-check.js:20
Ends the POST handler.
@@ line server-check.js:22
Makes the app available to the Sandbox.

@@ ai-check
### AI check

A learner asks a free AI assistant (GPT-6 Luna, through Pollinations, on
11 December 2026): "write the raw http request that posts the form
item=book&note=धन्यवाद to /orders on shop.example, just the request". This
is its answer, unchanged:

```http
POST /orders HTTP/1.1
Host: shop.example
Content-Type: application/x-www-form-urlencoded
Content-Length: 31

item=book&note=%E0%A4%A7%E0%A4%A8%E0%A5%8D%E0%A4%AF%E0%A4%B5%E0%A4%BE%E0%A4%A6
```

(Asked the same question twice more, it gave Content-Length 29 and 32 for
the same content.)

It looks right: the method, target, Host and Content-Type are all correct,
and it even escaped the Hindi note the way a form must. On the stage it is
sent to the shop exactly as written. Look at the content the server
received. Which line is wrong?

@@ ai-check.a
`Content-Type`: a form can't carry Hindi.
@@ ai-check.a.why
A form can carry any text: characters outside plain ASCII are sent as their
UTF-8 bytes, each written as `%` and two hexadecimal digits. That is what the
answer did.
@@ ai-check.b
`Content-Length: 31`.
@@ ai-check.b.why
Right. The content is 78 bytes, so the server stops after 31 and the rest is
left over.
@@ ai-check.c
The content: the note should be sent as Hindi letters, not `%E0%A4…`.
@@ ai-check.c.why
In a form body, those characters must be escaped. `%E0%A4%A7` is the three
UTF-8 bytes of ध, and the server turns them back into it.
@@ ai-check.d
It needs a `User-Agent` line.
@@ ai-check.d.why
User-Agent is useful but optional. The server accepted the request without
it.

@@ ai-check.answer
The content is 78 bytes: 15 for `item=book&note=`, then the seven characters
of धन्यवाद, three bytes each in UTF-8, each byte written as three characters
(`%E0`), so 63 more. The server read exactly 31 bytes, as the request
promised: `item=book&note=%E0%A4%A7%E0%A4%`. The note came out as ध followed by a
broken piece of the next character, and the order was saved anyway. The other 47 bytes
were left on the connection, where the server reads them as the beginning of
the *next* request. Here they are garbage. Had they looked like a request,
the server would have run it, and that is the root of request smuggling
(Go deeper, p4).

The model never counted: it wrote a number that looks like a length, and a
different number each time. Lengths are for programs to compute. Every HTTP
library and every browser sets Content-Length from the bytes it sends; write
it by hand only to learn how it works.

@@ ai-check.prompt
A prompt that would have avoided it: "…Compute Content-Length as the number
of bytes of the body after URL-encoding it as UTF-8, show the calculation,
and give me code (curl or JavaScript) that sends it, so the length is set by
the program rather than typed."

@@ mistakes
### Common mistakes

- **"A request is just the URL."** The URL becomes two parts of the message
  (the target and the Host field), and the method, version and other fields
  are just as much a part of it.
- **"Header names are case-sensitive."** Field names are not: `content-type`
  and `Content-Type` are the same field. Methods are: `get` is not `GET`.
- **"Host is optional; the address already says where."** In HTTP/1.1 a
  request without Host is refused with 400. One server often hosts many
  sites, and Host says which one.
- **"Content-Length counts letters."** It counts bytes. For English text
  that is the same number; for Hindi, Tamil or emoji it is not.
- **"Content-Type is decoration."** The server reads the content the way
  Content-Type says. With the wrong label, valid data turns into nonsense.
- **"HTTP/2 changed what a request means."** It changed how the request is
  encoded on the wire (binary frames, compressed fields), not its methods,
  fields or status codes.

@@ check
### Check

@@ c1
Which line of a request names the site the request is for?
@@ c1.a
The request line.
@@ c1.a.why
The request line holds the method, the target (such as `/cart`) and the
version, but not the site's name.
@@ c1.b
User-Agent.
@@ c1.b.why
User-Agent names the program that sent the request, not the site.
@@ c1.c
Host.
@@ c1.c.why
Right. HTTP/1.1 requires it, because one server can run many sites.
@@ c1.d
Content-Type.
@@ c1.d.why
Content-Type says how to read the content.

@@ c2
In this message, where does the content start?

```http
POST /comments HTTP/1.1
Host: blog.example
Content-Type: application/x-www-form-urlencoded
Content-Length: 7

text=hi
```
@@ c2.a
After the request line.
@@ c2.a.why
After the request line come the fields. The content comes after them.
@@ c2.b
After the first empty line.
@@ c2.b.why
Right. The empty line ends the fields; everything after it is content.
@@ c2.c
After the Content-Length line.
@@ c2.c.why
Fields can come in any order, so Content-Length isn't always the last. The
empty line is what ends them.
@@ c2.d
At `text=`: the server looks for the first `=`.
@@ c2.d.why
The server doesn't search for the content; the empty line tells it where the
content starts.

@@ c3
A response starts with `HTTP/1.1 404 Not Found`. Which part should a program
use to decide what happened?
@@ c3.a
404.
@@ c3.a.why
Right. The status code is for programs; the reason phrase is only for people.
@@ c3.b
Not Found.
@@ c3.b.why
The reason phrase is for people and can say anything; HTTP/2 doesn't send it.
@@ c3.c
HTTP/1.1.
@@ c3.c.why
That is the version the response is written in.
@@ c3.d
The whole line, compared as text.
@@ c3.d.why
Two servers can send the same code with different reason phrases, or none.

@@ c4
A server receives an HTTP/1.1 request with no Host field. What must it do?
@@ c4.a
Use the IP address it was reached on.
@@ c4.a.why
One IP address can serve many sites, so that doesn't say which one.
@@ c4.b
Answer 404 Not Found.
@@ c4.b.why
404 means there is nothing at a valid target. This request isn't valid.
@@ c4.c
Answer with the default site.
@@ c4.c.why
For an HTTP/1.1 request, the standard leaves no choice.
@@ c4.d
Answer 400 Bad Request.
@@ c4.d.why
Right. RFC 9112, §3.2 requires it.

@@ c5
The content of a request is `name=रिया`, sent as plain UTF-8. रिया is four
characters of three bytes each. What is its Content-Length?
@@ c5.a
9.
@@ c5.a.why
That counts characters. Each of the four Devanagari characters is three
bytes.
@@ c5.b
17.
@@ c5.b.why
Right: 5 bytes for `name=` and 12 for रिया.
@@ c5.c
12.
@@ c5.c.why
That is only the name. Every byte after the empty line counts, `name=` too.
@@ c5.d
4.
@@ c5.d.why
That counts only the letters of the value.

@@ c6
A request carries `{"item":"book"}`. Which field tells the server to read it
as JSON?
@@ c6.a
Accept.
@@ c6.a.why
Accept says which kinds of *answer* the client can read.
@@ c6.b
Content-Length.
@@ c6.b.why
Content-Length says how many bytes the content has, not what kind they are.
@@ c6.c
Content-Type.
@@ c6.c.why
Right: `Content-Type: application/json`.
@@ c6.d
None: the server sees the braces.
@@ c6.d.why
The content is only bytes. A server that guessed from the braces would
misread a form that happens to start with one.

@@ drill
### Interview drill

Answer each in your own words, out loud or typed. Then compare with the
model answer.

@@ drill d1
What is inside an HTTP request?
@@ drill d1.model
A start line, header fields, an empty line, and optionally a body. The
request line has the method (GET, POST…), the target (the path and query,
such as `/cart?x=1`) and the version (`HTTP/1.1`). Each field is a name, a
colon and a value. Host is required in HTTP/1.1; others describe the client
(User-Agent), what it accepts (Accept), its cookies (Cookie) or the body
(Content-Type, Content-Length). The empty line ends the fields, and the body
follows, read according to Content-Type and exactly Content-Length bytes
long. HTTP/2 and 3 encode the same parts in binary frames, with the request
line as pseudo-fields (`:method`, `:path`, `:authority`).

@@ drill d2
Why does HTTP/1.1 require the Host header?
@@ drill d2.model
Because one server, at one IP address, usually serves many sites (virtual
hosting). The request target is only a path, such as `/cart`, so without
Host the server can't tell whose `/cart` is meant. HTTP/1.0 didn't require
Host, so each site needed its own IP address to be found reliably. HTTP/1.1 made it required: a server
must answer 400 to a request without it, or with more than one. In HTTP/2
the `:authority` pseudo-field plays the same part. It also matters for
security: a server should never build links or password-reset emails from
the Host it receives, because the client chooses it.

@@ drill d3
What do Content-Type and Content-Length do, and what goes wrong when they
are wrong?
@@ drill d3.model
Content-Type says how to read the body: a form, JSON, HTML, an image.
Content-Length says how many bytes it has, so the reader knows where the
message ends and the next one begins on the same connection. A wrong
Content-Type makes the server misread valid data (JSON read as a form gives
empty fields), so servers should accept only the types they handle, answer
415 to the rest, and validate what they read. A wrong Content-Length either
cuts the body (too small: the rest is read as the next request, the root of
request smuggling) or makes the server wait for bytes that never come (too
large: a timeout). It counts bytes, not characters, which matters for any
non-English text, so it should always be computed by the HTTP library.

@@ deeper model
### Go deeper

*Optional. What a strong university course adds to this lesson. Nothing
below is needed to finish the lesson.*

**The formal model.** RFC 9112 defines an HTTP/1.1 message as a grammar, in
ABNF (RFC 5234):

```
HTTP-message = start-line CRLF
               *( field-line CRLF )
               CRLF
               [ message-body ]
start-line   = request-line / status-line
request-line = method SP request-target SP HTTP-version
field-line   = field-name ":" OWS field-value OWS
```

Everything up to the empty line is text a program can parse line by line.
The body is not: it is a run of bytes, and the grammar alone cannot say
where it ends. RFC 9112, §6.3 decides its length in order of precedence,
for a request:

1. If Transfer-Encoding is present and `chunked` is its last coding, the
   body is a series of chunks, each prefixed by its size in hexadecimal,
   ending with a chunk of size 0. (Chunked never appears with
   Content-Length: a request with both is refused, or Content-Length is
   ignored.)
2. Otherwise, if Content-Length is present, the body is exactly that many
   bytes. A value that is not a number is an error.
3. Otherwise the request has no body.

So framing (where one message ends) is decided by the header, and getting it
wrong never fails loudly: the reader simply puts the boundary in the wrong
place.

**Read the source.** RFC 9112, §2 (message format, two pages) and §6
(message body length), then RFC 9110, §8.6 (Content-Length).

@@ deeper p1
*Routine.* Which of these requests is not valid HTTP/1.1?
@@ deeper p1.a
`GET /a HTTP/1.1`, then `Host: x.example`, then an empty line.
@@ deeper p1.b
`GET /a HTTP/1.1`, then `host: x.example`, then an empty line.
@@ deeper p1.c
`GET /a HTTP/1.1`, then `Host : x.example`, then an empty line.
@@ deeper p1.d
`GET http://x.example/a HTTP/1.1`, then `Host: x.example`, then an empty line.

@@ deeper p2
*Routine.* A request's body is `{"city":"पुणे"}`, in UTF-8. पुणे is four
characters (प, ु, ण, े), each three bytes. What is its Content-Length?

@@ deeper p3
*Harder.* Write, line by line, the request a browser would send to post a
comment as a form with one field, `text=hi`, to `/comments` on
`blog.example`. It is read by the same HTTP/1.1 reader the shop's server
uses, and must be valid and complete.

@@ deeper p4
*Hard.* A front server (a proxy) and the server behind it share one
connection for many people's requests. An attacker sends one request with
both `Content-Length: 44` and `Transfer-Encoding: chunked`. The proxy
believes Content-Length; the server behind believes chunked. Using §6.3's
rules, explain what each one thinks the request is, why that lets the
attacker slip a request in front of the next user's, and what the standard
tells each to do instead.
@@ deeper p4.model
The two disagree about where the request ends. The proxy forwards 44 bytes
as one request. The back server reads the body as chunks and stops at the
`0` chunk, earlier, so it treats the remaining bytes, which the attacker
wrote to look like a request (`GET /admin …`), as the start of the next
request on the connection. The next user's request is appended to it, so
the server runs the attacker's request with the next user's fields
(cookies, for example) and sends the answer to that user. This is HTTP
request smuggling. RFC 9112 closes it: Transfer-Encoding overrides
Content-Length, a server may refuse a request that has both and must close
the connection after answering it, and a proxy that forwards one must first
remove Content-Length and frame it by the chunks (§6.3), so the two can
never disagree and nothing is left over to be read as another request
(§11.2).

@@ sources
### Sources

@@ source rfc9110-6
RFC 9110, HTTP Semantics, §6 "Message Abstraction" (2022).
@@ source rfc9110-5
RFC 9110, §5 "Fields".
@@ source rfc9110-8.3
RFC 9110, §8.3 "Content-Type".
@@ source rfc9110-8.6
RFC 9110, §8.6 "Content-Length".
@@ source rfc9112-2
RFC 9112, HTTP/1.1, §2 "Message" (2022).
@@ source rfc9112-3
RFC 9112, §3 "Request Line", including §3.2 on Host.
@@ source rfc9112-4
RFC 9112, §4 "Status Line".
@@ source rfc9112-6.3
RFC 9112, §6.3 "Message Body Length".
@@ source rfc9110-15.5.16
RFC 9110, §15.5.16 "415 Unsupported Media Type".
@@ source rfc9113-8.3
RFC 9113, HTTP/2, §8.3 "HTTP Control Data" (pseudo-header fields).
