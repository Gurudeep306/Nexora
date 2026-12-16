@@ title
PUT, PATCH or POST?

@@ file account.js
The address book page: a small function that turns the saved addresses into HTML.
@@ file merge-patch.js
Reads a JSON merge patch and applies it to a stored object, as RFC 7396 defines it.
@@ file server-ai.js
The free model's PUT handler, unchanged, with the address book page and the saved address around it so it can run.

@@ question
A customer opens the shop's address book and changes one thing: the pin
code, from 411001 to 411038. The page sends the change, the server answers
200 OK, and everything looks fine.

Then they open the address book again. Their name, street, landmark and city
are gone. All that is left is the new pin code.

The page sent only the field that changed, `{"pin":"411038"}`, with the
method PUT. The server did exactly what PUT asks for. Which method should the
page have used, and why did "update" wipe the address?

By the end of this lesson you will be able to say what PUT, PATCH and POST
each ask the server to do, which of them can be sent twice safely, and how
to send a change to one field without losing the rest.

@@ explore-1
The page makes three changes to Asha's saved address, one after another,
each with a different method. The address was saved last week with POST, so
the shop gave it the id 1 and the address `/addresses/1`.

1. **PUT /addresses/1** with the whole address, new pin code included.
2. **PATCH /addresses/1** with only `{"pin":"411045"}`.
3. **POST /addresses** with the whole address and another pin code.

Step through it and watch three places: the request's content in the message
view, the addresses store in the server, and the address book page at the
end. Each change uses a different pin code, so you can tell which request
did what.

@@ explain-methods
### Replace, change, or process

The three methods ask for three different things. The words come from the
standard that defines them (RFC 9110, §9.3.4).

**PUT** means "make the resource at this address be exactly what I am
sending". A [resource](#glossary-resource) is whatever a URL names, here
the saved address `/addresses/1`. The server stores the content as the new
state of that resource, replacing the old one (RFC 9110, §9.3.4). So the
page sent the whole address, and the stored address became exactly that
whole address. Line 27 does it: it stores the request's content under the
id, and nothing of the old address survives unless the request carried it.
If nothing was stored at that URL before, PUT creates it, and the answer is
201 Created instead of 200 OK.

**PATCH** means "change the resource in the way this document describes"
(RFC 5789, §2). The content is not the new address; it is a set of
instructions, a *patch document*, and its Content-Type says which patch
format it is written in. The page sent `{"pin":"411045"}` as a JSON merge
patch: "set pin to 411045, leave everything else". The name, street,
landmark and city stayed.

**POST** means "process this content, in whatever way this resource does
things" (RFC 9110, §9.3.3). For `/addresses`, the shop's way is to save it as
a new address. So the third request did not change address 1 at all: it
made address 2, and the answer was 201 Created with a Location field naming
the new address, `/addresses/2`.

Notice where each request was sent. PUT and PATCH went to the address that
was changed, `/addresses/1`. POST went to the collection, `/addresses`,
because the client doesn't know the new address's id until the server
answers.

@@ line server-addresses.js:1
Brings in the course's server framework: `server` makes the web server,
`store` keeps records in memory.
@@ line server-addresses.js:2
Brings in the address book page.
@@ line server-addresses.js:3
Brings in two helpers that read and apply a JSON merge patch.
@@ line server-addresses.js:5
Creates the server.
@@ line server-addresses.js:6
Opens the store of saved addresses.
@@ line server-addresses.js:7
Opens the store that keeps the customer's credit.
@@ line server-addresses.js:9
Registers a handler for **GET** requests to `/account`, the address book
page.
@@ line server-addresses.js:10
Builds the page from every saved address and sends it.
@@ line server-addresses.js:11
Ends the GET handler.
@@ line server-addresses.js:13
Registers a handler for **GET** requests to one address, such as
`/addresses/1`: the address book page links each address here.
@@ line server-addresses.js:14
Looks the address up by the id in the URL.
@@ line server-addresses.js:15
An id with no address gets 404.
@@ line server-addresses.js:16
Answers with the stored address as JSON.
@@ line server-addresses.js:17
Ends the GET handler.
@@ line server-addresses.js:19
Registers a handler for **POST** requests to the collection `/addresses`.
@@ line server-addresses.js:20
Saves the content as a new address. The store gives it the next id.
@@ line server-addresses.js:21
Answers **201 Created**, with a Location field naming the new address, and
the address itself as JSON.
@@ line server-addresses.js:22
Ends the POST handler.
@@ line server-addresses.js:24
Registers a handler for **PUT** requests to one address, such as
`/addresses/1`. `:id` takes whatever stands in that place.
@@ line server-addresses.js:25
The id from the URL.
@@ line server-addresses.js:26
Notes whether something was stored at that id before.
@@ line server-addresses.js:27
Stores the request's content, and only that, as the address with this id.
Whatever the old address had and the content doesn't is gone.
@@ line server-addresses.js:28
Answers 200 if it replaced an address, 201 if it created one, with the
stored address.
@@ line server-addresses.js:29
Ends the PUT handler.
@@ line server-addresses.js:31
Registers a handler for **PATCH** requests to one address.
@@ line server-addresses.js:32
Reads the Content-Type's format name, without parameters, in lower case.
@@ line server-addresses.js:33
Any format other than a JSON merge patch is refused with 415, and the
Accept-Patch field names the format the shop does read.
@@ line server-addresses.js:34
Looks up the address to change.
@@ line server-addresses.js:35
A patch needs something to change: an unknown id gets 404.
@@ line server-addresses.js:36
Reads the content as JSON. It gives nothing back if the content is not a
JSON object.
@@ line server-addresses.js:37
Anything that is not a JSON object is refused with 400.
@@ line server-addresses.js:38
Applies the patch to the stored address: fields in the patch are set, a
field set to `null` is removed, and every other field is kept. The id
always stays the address's own.
@@ line server-addresses.js:39
Stores the changed address under its id.
@@ line server-addresses.js:40
Answers with the changed address.
@@ line server-addresses.js:41
Ends the PATCH handler.
@@ line server-addresses.js:43
Registers a handler for **PATCH** requests to `/credit`, in the shop's own
patch format: `{"add": 50}` means "add ₹50".
@@ line server-addresses.js:44
Reads the current credit, or starts from ₹0.
@@ line server-addresses.js:45
Adds the amount the request names to whatever the credit is now.
@@ line server-addresses.js:46
Stores the new credit.
@@ line server-addresses.js:47
Answers with the new credit.
@@ line server-addresses.js:48
Ends the credit handler.
@@ line server-addresses.js:50
Makes the app available to the course's Sandbox, which runs it.

@@ explain-patch
### A patch is a document with a format

PATCH needs more than "here are some fields". The standard says the changes
are written in a *patch document*, and the media type in Content-Type says
which format (RFC 5789, §2). Different formats mean different things, so
the server must know which one it is reading.

The shop reads one format, the [JSON merge patch](#glossary-merge-patch)
(RFC 7396). It looks like the resource itself, with three rules:

- a field in the patch is set to the patch's value: `{"pin":"411045"}`;
- a field set to `null` is removed: `{"landmark":null}` deletes the
  landmark;
- a field the patch doesn't mention is left alone.

Objects inside objects follow the same rules, one level down. That is why it
is easy to read: to change the pin code, you send what you would see if you
looked only at the pin code.

Its limits come from the same simplicity. It can't set a field to `null`,
because `null` means "remove". It can't change one item inside a list: a
list in the patch replaces the whole list.

The other common format is the JSON Patch (RFC 6902): a list of operations,
such as `[{"op":"replace","path":"/pin","value":"411045"}]`. It can do what
a merge patch can't (add one item to a list, move a value, test a value
before changing it), at the cost of being harder to write and read.

@@ predict-1
Now each change is sent the way phone networks often force it: the server
does the work and answers, but the answer is lost on the way back. The page
doesn't know whether the request worked, so it sends the same request again.

PUT with the whole address, then PATCH with the pin code, then POST with the
whole address: each sent twice, with the first answer lost. Which one leaves
the shop's data different from what one successful request would have left?

@@ predict-1.a
PUT: sending a write twice always does it twice.
@@ predict-1.a.why
PUT says what the address must be. The second PUT stores the same address
again, so the address ends up exactly as one PUT would have left it.
@@ predict-1.b
POST: the second one makes another address.
@@ predict-1.b.why
Right. POST to the collection means "save this as a new address", and the
server can't tell a repeat from a second address. One change, two new
addresses.
@@ predict-1.c
PATCH: a patch can never be repeated safely.
@@ predict-1.c.why
It depends on the patch. "Set the pin code to 411038" gives the same address
however many times you apply it. Some patches are not like that, and you
will meet one next.
@@ predict-1.d
None of them: the server only ever runs a request once.
@@ predict-1.d.why
The server can't tell that the second request is a repeat. Each request
that arrives is handled, so whatever a request does, it does again.

@@ explore-2
### Each one, sent twice

Step through all six requests. After each lost answer, the page sends the
same request again.

- The two PUTs both store the same whole address under id 1.
- The two PATCHes both set the pin code to 411038, which it already is
  after the first.
- The two POSTs make address 2 and address 3, the same address twice. The
  customer now sees two copies in their address book.

The address book page at the end shows the result.

@@ explain-idempotent
### Idempotent: the same effect, however many times

In lesson 02-01 a repeated payment charged the customer twice, and you met
the word for requests that don't do that: [idempotent](#glossary-idempotent).
A request is idempotent when sending it twice has the same intended effect
on the server as sending it once.

The standard makes this a property of the method (RFC 9110, §9.2.2). PUT
and DELETE are idempotent by definition, and so are the safe methods, the
ones that ask for no change at all (GET and HEAD among them). "Make it exactly this" gives the same result the
second time; so does "delete it".

POST promises nothing: the second POST is processed again, whatever that
means for the resource. That is why the payment in 02-01 needed an
idempotency key, and why POST here makes a second address.

PATCH promises nothing either (RFC 5789, §2), because a patch can say
anything. A merge patch that *sets* values is idempotent: after the first
one, the second changes nothing. A patch that *adds to* something is not.

Why it matters: a client may send an idempotent request again by itself when
the connection fails before the answer arrives, because the result can't be
worse than one success (RFC 9110, §9.2.2). It must not do that with POST,
unless it has another way to know the request is safe to repeat, such as an
idempotency key.

Idempotent is not the same as safe. A safe method (GET) asks for no change
at all. PUT changes the address; it is only idempotent, because doing it
again changes nothing more.

@@ predict-2
The shop also keeps a credit balance for each customer, starting at ₹0. The
page sends `PATCH /credit` with `{"add":50}`, in the shop's own patch format,
which means "add ₹50 to the credit". The answer is lost, and the page sends
the same PATCH again. How much credit does the customer have now?

@@ predict-2.a
₹50: PATCH is idempotent, so the second one changes nothing.
@@ predict-2.a.why
PATCH is idempotent only when its patch is. "Add ₹50" adds ₹50 every time
it is applied.
@@ predict-2.b
₹100.
@@ predict-2.b.why
Right. Each PATCH added ₹50 to what was there: 0 + 50 + 50.
@@ predict-2.c
₹50: the server notices that the same PATCH came twice.
@@ predict-2.c.why
Nothing in the request says it is a repeat, so the server can't tell it from
a second, real top-up.
@@ predict-2.d
₹0: the server refuses a PATCH that would change the credit twice.
@@ predict-2.d.why
The server has no rule against it. Both requests are valid, and both are
applied.

@@ explain-credit
### Same method, different promise

₹100. The method was PATCH both times, and the effect doubled. Read lines 44
to 46: the handler takes the credit as it is *now* and adds to it. Applied
twice, it adds twice.

Compare the merge patch `{"pin":"411038"}`: it says what the pin code must
*be*, so applying it again changes nothing. Whether a PATCH is idempotent is
decided by what its patch document says, not by the method.

If a top-up like this must survive lost answers, it needs what 02-01's
payment needed: an idempotency key, so the server can recognise the repeat.
Or the page can say the result instead of the change (`{"credit":50}` as a
merge patch), which is only correct if nobody else changes the credit in
between. Lesson 02-06 shows how to make that safe.

@@ predict-3
Back to the customer at the start. The address was saved with POST. Then the
page sent the new pin code with PUT, and only the new pin code:
`PUT /addresses/1` with `{"pin":"411038"}`. What does the shop store as
address 1?

@@ predict-3.a
The old address with the new pin code: PUT updates the fields it is sent.
@@ predict-3.a.why
That is what a merge patch does. PUT replaces: the content becomes the whole
address.
@@ predict-3.b
Only the pin code (and the id).
@@ predict-3.b.why
Right. The content was only the pin code, and PUT makes the address exactly
the content.
@@ predict-3.c
Nothing changes: the server refuses a PUT that leaves out fields.
@@ predict-3.c.why
The standard asks for no particular fields, and this shop checks none. The
answer is 200 OK.
@@ predict-3.d
A second address with only the pin code, next to the old one.
@@ predict-3.d.why
PUT is sent to `/addresses/1` and changes that address. Making another
address is what POST to `/addresses` does.

@@ break-1
### Break it: the incident

This is what happened to the customer, step by step.

Line 27 stores the content and nothing else: `{"pin":"411038"}` plus the id.
The answer is 200 OK, because the server did what PUT asked: "make the
address exactly this". The address book page at the end shows the result:
only the pin code.

The server is correct. The page used the wrong method for what it meant. It
meant "change the pin code"; it said "replace the address with a pin code".

@@ fix-1
### Fix: send a patch

The page sends the change as a JSON merge patch with PATCH, to the same
address: `PATCH /addresses/1`, `Content-Type: application/merge-patch+json`,
content `{"pin":"411038"}`.

Step through it. The answer to the first PATCH is lost, so the page sends it
again. The stored address keeps every field and has the new pin code, and
the second PATCH leaves it exactly as the first did.

The other correct fix is a PUT with the *whole* address, new pin code
included. That also repeats safely. It needs the page to have the whole
address and to send all of it, and if someone else changed the address
meanwhile, a whole-address PUT quietly overwrites their change. A patch
touches only the field it names. (A PUT can be made to refuse instead, by
sending `If-Match` with the version it last saw; lesson 02-06 builds that.)

@@ indepth patch-format
### What the server says when it can't read the patch

The page's first try at the fix sent the merge patch with
`Content-Type: application/json`. Step through it: the shop answers **415
Unsupported Media Type**.

`application/json` says "this is JSON". It doesn't say which patch format
the JSON is (a merge patch has its own registered media type,
`application/merge-patch+json`), and the two formats above are both JSON. RFC 5789 says to
answer a patch in a format the server doesn't support with 415, and to name
the formats it does support in an **Accept-Patch** field (RFC 5789, §2.2).
The shop's answer carries `Accept-Patch: application/merge-patch+json`.

Many real APIs accept `application/json` for PATCH and treat it as a merge
patch. It works, but the meaning is then the API's own rule, written in its
documentation, not the standard's.

@@ ai-check
### AI check

A learner asks a free AI model (gpt-oss-120b, on Groq's free tier, on
16 December 2026): "write the express handler for PUT /addresses/:id that
updates a saved address. the page sometimes sends only the fields that
changed, like just the pin code. keep the addresses in an in-memory object.
just the code". This is its handler, unchanged (its setup lines and its
optional extra routes are left out here):

```js
app.put('/addresses/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;            // may contain only the fields that changed

  // 1️⃣  Verify address exists
  if (!addresses[id]) {
    return res.status(404).json({ error: `Address with id ${id} not found` });
  }

  // 2️⃣  Merge the existing address with the incoming fields
  //     (shallow merge – works because address fields are primitive)
  const updatedAddress = { ...addresses[id], ...updates };
  addresses[id] = updatedAddress;

  // 3️⃣  Respond with the updated object
  res.json(updatedAddress);
});
```

Asked twice more, it wrote the same merge each time. It does what it was
asked: sending only the pin code no longer wipes the address. On the stage,
Asha moves house. Her new address has no landmark, and the page sends the
whole new address with PUT. Look at what the server stored. Which promise
does this handler break?

@@ ai-check.a
It answers 200, but it should answer 201 Created.
@@ ai-check.a.why
201 is for a PUT that creates a resource. This one changed an address that
existed, so 200 is right.
@@ ai-check.b
PUT's promise: the stored address becomes exactly what was sent. Here a field
the client left out survives.
@@ ai-check.b.why
Right. The client sent a whole address without a landmark, and the old
landmark is still there.
@@ ai-check.c
Idempotency: sending this PUT twice changes the address twice.
@@ ai-check.c.why
Merging the same fields twice gives the same address as merging them once,
so this handler is still idempotent. The problem is what one request does.
@@ ai-check.d
It must check that the request has every field before saving.
@@ ai-check.d.why
Checking the fields is good practice, but it isn't what went wrong on the
stage. The request had every field the new address has.

@@ ai-check.answer
The new address was stored with the *old* landmark: "7 Hill View, Opposite
the bus stand", a landmark that belongs to 14 Lake Road. A delivery driver
would be sent looking for the wrong bus stand.

PUT promises replacement: the content becomes the resource's state (RFC
9110, §9.3.4). A client that sends a whole representation without a field is
saying "this field no longer exists". The handler merges instead, so with
PUT a client can never remove a field, and every client that follows the
standard gets a result it didn't ask for. The model was asked for a PUT that
accepts partial content, and it did that instead of saying that PUT can't
mean "partial", which is what PATCH is for.

@@ ai-check.prompt
A prompt that would have avoided it: "…The page sometimes sends only the
fields that changed. Which HTTP method should each case use according to RFC
9110 and RFC 5789? Write a PUT handler that replaces the whole address, and
a PATCH handler that accepts application/merge-patch+json (RFC 7396), where
null removes a field."

@@ mistakes
### Common mistakes

- **"PUT is for updates, POST is for creating."** The rule is replace versus
  process. PUT can create, at an address the client chooses
  (`PUT /addresses/home` answers 201 if there was none), and POST can update,
  if that is how the resource processes what it receives.
- **"PUT can take only the fields that changed."** PUT replaces the whole
  resource. Fields left out are gone, as the customer found out. To change
  one field, use PATCH.
- **"PATCH is just a partial PUT."** A PATCH carries a patch document in a
  named format. `{"pin":"411038"}` means one thing as a merge patch; JSON
  Patch would refuse it.
- **"PATCH is idempotent."** Only when its patch is. "Set the pin code" is;
  "add ₹50" is not.
- **"A write is always dangerous to repeat."** PUT and DELETE are
  idempotent: repeating them after a lost answer is safe by design.
- **"Idempotent means safe."** Safe means no change is asked for (GET).
  Idempotent means repeating changes nothing more. PUT is idempotent and not
  safe.

@@ check
### Check

@@ c1
The shop's address 1 is `{"name":"Asha Rao","city":"Pune","pin":"411001"}`.
The page sends `PUT /addresses/1` with `{"pin":"411038"}`, and the server
follows the standard. What is stored at `/addresses/1`?
@@ c1.a
`{"name":"Asha Rao","city":"Pune","pin":"411038"}`.
@@ c1.a.why
That would be a merge, what PATCH with a merge patch does.
@@ c1.b
Nothing: a PUT with missing fields is refused.
@@ c1.b.why
The standard doesn't require any particular fields; the content simply
becomes the new state.
@@ c1.c
`{"pin":"411038"}`.
@@ c1.c.why
Right. PUT replaces the address with the content, so only the pin code is
left.
@@ c1.d
A second address with only the pin code.
@@ c1.d.why
PUT targets the address in its URL, `/addresses/1`. Making a new address in
the collection is what POST to `/addresses` does.

@@ c2
Which two methods does RFC 9110 define as idempotent but not safe?
@@ c2.a
POST and PUT.
@@ c2.a.why
POST is not idempotent: a repeat is processed again.
@@ c2.b
PUT and DELETE.
@@ c2.b.why
Right. Both change the server, and repeating either changes nothing more.
@@ c2.c
PATCH and POST.
@@ c2.c.why
Neither is idempotent by definition. A PATCH is idempotent only when its
patch is.
@@ c2.d
GET and HEAD.
@@ c2.d.why
They are idempotent, but they are also safe: they ask for no change at all.

@@ c3
The page sends `PATCH /addresses/1` with
`Content-Type: application/merge-patch+json` and `{"landmark":null}`. What
happens to the landmark?
@@ c3.a
It is removed.
@@ c3.a.why
Right. In a merge patch, `null` means "remove this field".
@@ c3.b
It is set to `null`.
@@ c3.b.why
A merge patch can't set a field to `null`; `null` is its way of saying
"remove".
@@ c3.c
The whole address is replaced with `{"landmark":null}`.
@@ c3.c.why
That is what PUT would do. A merge patch changes only the fields it names.
@@ c3.d
Nothing: a patch must change at least one value.
@@ c3.d.why
Removing a field is a change, and `{"landmark":null}` is a valid merge patch.

@@ c4
A page sends `POST /addresses` and the answer is lost. What should it do?
@@ c4.a
Send it again at once: the result can't be worse than one success.
@@ c4.a.why
That is true for idempotent methods. A second POST may save a second address.
@@ c4.b
Send it again with the same idempotency key, or first ask the server
whether the address was saved.
@@ c4.b.why
Right. POST promises nothing on a repeat, so the client needs a way for the
server to recognise it, or to find out what happened.
@@ c4.c
Send it with PUT instead.
@@ c4.c.why
PUT needs the address of the resource, and the client doesn't know the id the
server gave the new address.
@@ c4.d
Nothing: the server rejects a repeated POST by itself.
@@ c4.d.why
Nothing in a plain POST tells the server it is a repeat.

@@ c5
The shop answers a PATCH with `415 Unsupported Media Type` and
`Accept-Patch: application/merge-patch+json`. What was wrong with the
request?
@@ c5.a
PATCH is not allowed on this address.
@@ c5.a.why
That would be 405 Method Not Allowed. 415 is about the content's format.
@@ c5.b
The address doesn't exist.
@@ c5.b.why
That would be 404 Not Found.
@@ c5.c
The patch document is in a format the server doesn't read.
@@ c5.c.why
Right. Accept-Patch names the format it does read (RFC 5789).
@@ c5.d
The patch tried to change the id.
@@ c5.d.why
The server never read the patch's content: it refused the format first.

@@ c6
A client sends `PUT /addresses/home` with a whole address, and nothing was
stored at `/addresses/home` before. What does a server that follows RFC 9110
answer?
@@ c6.a
404 Not Found: PUT can only change what exists.
@@ c6.a.why
PUT can create: the content becomes the state of the resource at that URL.
@@ c6.b
200 OK, the same as for a replacement.
@@ c6.b.why
The standard asks for a different answer when PUT creates the resource.
@@ c6.c
201 Created.
@@ c6.c.why
Right. A PUT that creates a resource must answer 201 (RFC 9110, §9.3.4).
@@ c6.d
303 See Other, pointing at the new address.
@@ c6.d.why
The client already knows the address: it chose it.

@@ drill
### Interview drill

Answer each in your own words, out loud or typed. Then compare with the
model answer.

@@ drill d1
For each change, choose PUT, PATCH or POST, and say what happens if the
request is sent twice: (1) save a new delivery address; (2) change only the
pin code of address 7; (3) replace a user's profile picture at
`/users/42/picture`; (4) add ₹50 to a wallet.
@@ drill d1.model
(1) POST to `/addresses`: the server creates the address and gives it an id.
Sent twice, it saves two addresses, so a retry needs an idempotency key.
(2) PATCH `/addresses/7` with a merge patch `{"pin":"…"}`: sent twice, the
same result, because it sets a value. (3) PUT `/users/42/picture` with the
image: it replaces whatever was there; sent twice, the same picture.
(4) POST to something like `/wallet/top-ups`, or a PATCH in a format that
adds. Either way it is not idempotent: sent twice, ₹100 is added. It needs an
idempotency key, so the server can recognise the repeat.

@@ drill d2
What is the difference between PUT, PATCH and POST?
@@ drill d2.model
PUT replaces the resource at the request's URL with the content: the content
is the new state, and fields left out are gone; it can also create, at a URL
the client chooses, answering 201. PATCH applies a set of changes described
in a patch document, whose format is named by Content-Type, such as JSON
Merge Patch (null removes a field) or JSON Patch (a list of operations).
POST asks the resource to process the content by its own rules; on a
collection that usually means creating a new member, answered with 201 and a
Location. PUT is idempotent by definition; PATCH is idempotent only when its
patch is; POST makes no promise.

@@ drill d3
What does idempotent mean, and why does it matter?
@@ drill d3.model
A request is idempotent when sending it twice has the same intended effect
on the server as sending it once. It matters because networks lose answers:
the client can't tell a request that failed from one whose answer was lost.
For an idempotent request, sending it again is always fine, so clients,
libraries and proxies may retry it automatically. For a non-idempotent one
(POST, or a PATCH that adds), a blind retry can do the work twice, such as a
double charge or a duplicate address, so it needs an idempotency key or a way
to check first. Idempotent is not safe: PUT changes data, but repeating it
changes nothing more. The response may differ (201 the first time, 200 the
second); what must match is the effect on the server.

@@ deeper model
### Go deeper

*Optional. What a strong university course adds to this lesson. Nothing
below is needed to finish the lesson.*

**The formal model.** Treat the resource's state as a value *s*, and a
request as a function *f* that maps the state before it to the state after
it. A request is idempotent when applying it twice is the same as applying it
once, for every state:

```
f(f(s)) = f(s)        for every s
```

- **PUT with content *r*** is the constant function *f(s) = r*. Then
  *f(f(s)) = r = f(s)*: idempotent, whatever *s* was.
- **A merge patch *p*** sets some fields and removes others. After one
  application, every field *p* names already has *p*'s value (or is already
  gone), so a second application changes nothing: idempotent.
- **"Add 50"** is *f(s) = s + 50*, and *f(f(s)) = s + 100*: not idempotent.
  So is JSON Patch's `add` to the end of a list (RFC 6902, §4.1), which
  appends one more item each time.
- **POST to a collection** adds a new member each time: *f(S) = S ∪ {new}*,
  where the new member's id differs each time. Not idempotent.

Idempotence is about one request repeated. It says nothing about two
different requests: PUT *a* then PUT *b* leaves *b*, and PUT *b* then PUT *a*
leaves *a*. When two clients change the same resource, the order decides who
wins, and one change can silently erase the other. That is the lost update,
and it needs a different tool (Go deeper, p4).

**Read the source.** RFC 9110, §9.2.2 (idempotent methods), §9.3.3 (POST)
and §9.3.4 (PUT); RFC 5789, §2 (PATCH); RFC 7396 (JSON Merge Patch, four
pages, with its algorithm).

@@ deeper p1
*Routine.* Which of these requests is not idempotent?
@@ deeper p1.a
`DELETE /addresses/2`.
@@ deeper p1.b
`PUT /users/42/picture` with an image.
@@ deeper p1.c
`PATCH /addresses/1` with the merge patch `{"pin":"411038"}`.
@@ deeper p1.d
`PATCH /cart` with the JSON Patch `[{"op":"add","path":"/items/-","value":"book"}]`.

@@ deeper p2
*Routine.* Address 1 has five fields: name, line, landmark, city and pin (and
its id). The page sends `PATCH /addresses/1` with the merge patch
`{"landmark":null,"pin":"411038"}`. The answer is lost, and it sends the same
PATCH again. How many fields does the address have now, not counting the id?

@@ deeper p3
*Harder.* The stored address is:

```json
{"name":"Asha Rao","line":"14 Lake Road","landmark":"Opposite the bus stand","city":"Pune","pin":"411001","contact":{"phone":"+91 20 2555 0101","email":"asha@example.com"}}
```

Write the JSON merge patch that turns it into:

```json
{"name":"Asha Rao","line":"14 Lake Road","city":"Pune","pin":"411038","contact":{"phone":"+91 20 2555 0199","email":"asha@example.com"}}
```

Your patch is applied with the shop's own `mergePatch` (RFC 7396), once and
then a second time, and both results must be exactly the address above.

@@ deeper p4
*Hard.* Two people share one account. Both open the address book and see
the same address 1. One changes the city and saves with a whole-address PUT;
a second later, the other changes the pin code and saves with a
whole-address PUT. Explain what is stored and why, why both requests being
idempotent doesn't help, and how a PUT that carries `If-Match` with the
address's ETag makes this lost update impossible.
@@ deeper p4.model
Each person sent the whole address as they last saw it. The second PUT
replaces the address with its content, which still has the old city, so the
first person's change is silently gone: a lost update. Idempotence doesn't
help, because it is about repeating one request, and these are two different
requests; their order decides the result. The fix is a conditional request.
Each GET returns the address with an ETag, a validator that changes whenever
the address changes. Each client sends its PUT with `If-Match: <the ETag it
saw>`. The server applies a PUT only if the address's current ETag still
matches; otherwise it answers 412 Precondition Failed and changes nothing
(RFC 9110, §13.1.1). The first PUT succeeds and changes the ETag; the second
carries the old ETag and is refused, so its client must read the new address,
apply its change to it, and try again. No change is lost. Lesson 02-06 builds
this.

@@ sources
### Sources

@@ source rfc9110-9.2.2
RFC 9110, HTTP Semantics, §9.2.2 "Idempotent Methods" (2022).
@@ source rfc9110-9.3.3
RFC 9110, §9.3.3 "POST".
@@ source rfc9110-9.3.4
RFC 9110, §9.3.4 "PUT".
@@ source rfc9110-13.1.1
RFC 9110, §13.1.1 "If-Match".
@@ source rfc5789
RFC 5789, PATCH Method for HTTP (2010), §2 "The PATCH Method" and §2.2 "Error Handling".
@@ source rfc7396
RFC 7396, JSON Merge Patch (2014).
@@ source rfc6902
RFC 6902, JavaScript Object Notation (JSON) Patch (2013), §4.1 "add".
