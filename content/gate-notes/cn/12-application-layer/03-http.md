---
id: http
subject: cn
chapter: application-layer
title: HTTP
order: 3
prerequisites: [tcp-connection]
pyq_topics: [cn/application]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count and time is worked out by _checks/cn/ch12_http.py and app_formulas.py."
  - "PYQs: src/gate/questions.json (cn/application); every key derived again in _checks/cn/app_pyqs.py."
  - "Facts checked against RFC 9110, RFC 9111 and RFC 9112, and Kurose and Ross, Computer Networking, chapter 2."
updated: "2026-12-23"
---

You open a news page. First comes the text, then the pictures drop in one after another. The line is fast, so why does it not all come at once?

*Scope: GATE 2027.* You have the address from [DNS](lesson:dns) and a connection from TCP. Now the page itself is fetched.

:::why{#why}
- **The problem:** A page is not one thing. It is an HTML file that names other files: pictures, styles, programs. Each of them must be asked for.
- **The obvious way:** For every file open a connection, ask, take the answer, close.
- **Where it hurts:** Opening costs a whole round trip before anything is asked. With 50 files and 100 ms for each round trip, 5 seconds go into greetings alone.
- **The idea:** Stay connected and ask again and again. Better still, do not even wait for one answer before the next question.
:::

:::terms{#terms}
- **HTTP:** The language of browsers and web servers. It runs over TCP, port 80, or 443 when encrypted.
- **Object:** One file of a page, such as a picture. It has its own address.
- **RTT:** The time for one round trip: a small message there, and its answer back.
- **Persistent:** The connection stays open for the next request. Non-persistent: it is closed after each answer.
- **Pipelining:** Sending the next request before the last answer has come.
- **Cache:** A place near you that keeps copies of files.
:::

## Ordering by phone

Four dishes from a restaurant, and you do not know the menu yet.

:::machine{#fig-menu spec="cn-12-story-menu" depth="quick"}
:::

- The **menu** comes first. You cannot order what you do not know, and it is the same with the HTML file.
- The dishes were the same each time. Only the number of trips changed.

## From one file to a whole page

1. **One connection for each file.** *Fails:* every file pays for its own handshake.
2. **Several such connections side by side.** Better: k files travel at the same time. *Still:* each one has its own handshake.
3. **Keep one open.** Only one handshake. *Still:* each file waits for the one before.
4. **Ask for all at once.** One round trip for all requests. *Still:* a slow first answer blocks the others, because answers come in order.
5. **Do not ask at all.** If a fresh copy is near, no trip is needed. That is the cache.

:::intuition{#picture title="Keep this picture" depth="quick"}
Think in trips, not in bytes. For small files the packing is nothing and the way is everything. So the art of a fast page is to go fewer times.
:::

:::world{#world}
- **See it yourself:** Press F12 in the browser, open “Network” and load a page. Each line is one request, with its status and its time.
- **Second visit:** Many lines there say that they come from the cache, or have the status 304, “not changed”. So the page is faster.
- **HTTP/2:** Sends many answers mixed over one connection, so that a slow one no longer blocks the rest.
- **HTTP/3:** Runs over QUIC on UDP, to save round trips at the start.
:::

## How many requests, how many connections?

**Picture it:** a page shows three pictures. You press Enter once. How often does the browser really ask, and how many connections does it open for that? These are two different numbers, and questions like to mix them up.

Each file needs its own request. The connection is another matter: a **persistent** one stays open for the next request,
a **non-persistent** one is closed after each answer.

:::machine{#fig-count spec="cn-12-http-count" depth="quick"}
:::

**Rule:** a page with N objects needs **N + 1 requests**. Non-persistent: **N + 1 connections**. Persistent: one
connection **for each server** is enough.

::::example{#ex-count level="easy" title="A small shop page" depth="quick"}
A page names four pictures and two scripts, all on the same server. How many requests and connections?

:::step{why="The HTML file itself is a file too."}
1 + 4 + 2 = 7 files, so 7 requests.
:::

:::step{why="Non-persistent connections carry one file, persistent ones any number."}
Connections: 7, or 1.
:::

:::answer
**7 requests** in both modes; **7** or **1** connections.
:::
::::

**Spot it:** “embedded images”, “non-persistent”, “minimum number of TCP connections”.

:::trick{#trick-files title="Count files, forget sizes" depth="quick"}
Count the files: the HTML plus each different object. That is the number of requests, and of non-persistent connections. Sizes and the text of the page do not count.

- **Works when:** the cache is empty.
- **Fails when:** a file is named twice or is cached already. It is asked for once, or not at all.
- **Example:** text, 3 pictures: 4 files, not 5.
:::

::::example{#ex-count-text view="row" level="easy" title="Where is the text?" adds="the text of a page travels inside the HTML file" depth="quick"}
A page has a long text and three pictures. The browser uses non-persistent HTTP. How many connections?

:::step{why="The text is part of the HTML file."}
Files: HTML and three pictures.
:::

:::answer
**4 connections**, not 5.
:::

:::machine{#fig-ex-count-text spec="cn-12-ex-count-text" depth="quick"}
:::
::::

::::example{#ex-count-servers view="row" level="medium" title="Objects on another server" adds="a persistent connection leads to one server only" depth="quick"}
The page and two pictures are on S1, one advertisement is on S2. Persistent HTTP. How many connections at least?

:::step{why="A TCP connection has two fixed ends."}
The one to S1 cannot carry a request to S2.
:::

:::answer
**2 connections**, 4 requests.
:::

:::machine{#fig-ex-count-servers spec="cn-12-ex-count-servers" depth="quick"}
:::
::::

::::example{#ex-count-parallel view="row" level="gate" title="Do parallel connections need more?" adds="working in parallel changes the time, not the number of non-persistent connections" depth="quick"}
A page has 6 objects. A browser uses non-persistent HTTP with up to 3 connections at a time. How many connections in all? How many at once?

:::step{why="Each file still gets its own."}
7 files, 7 connections.
:::

:::step{why="The objects are known only when the HTML has arrived."}
First 1 alone, then 3, then 3.
:::

:::answer
**7 in all, at most 3 at once.**
:::

:::machine{#fig-ex-count-parallel spec="cn-12-ex-count-parallel" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-25" view="row" title="Five small images, one by one" tests="fig-count,trick-files" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-28" view="row" title="One page, one image" tests="fig-count" depth="quick"}
:::
:::practice{id="nx-cn-12-03-q01" view="row" title="Three servers, two modes" depth="quick"}
:::
:::practice{id="nx-cn-12-03-q02" view="row" title="An image that appears twice" depth="quick"}
:::

## How many round trips?

**Picture it:** the server stands on another continent, and one round trip takes 200 ms. The files are tiny. So the waiting time is almost only trips. Count them, and you know the time.

Opening a connection costs one RTT. Asking and receiving costs one more: the request travels with the last ACK of the
handshake.

:::machine{#fig-time spec="cn-12-http-time" depth="quick"}
:::

**Rule:** the page itself takes 2 RTT. Then N objects need, in RTT:

| Mode | Objects |
|---|---|
| Non-persistent, one by one | $2N$ |
| Non-persistent, k at a time | $2\lceil N/k\rceil$ |
| Persistent | $N$ |
| Persistent with pipelining | $1$ |

The 2 in the first two rows is “hello” plus “the file”. A persistent connection has said hello already, so only 1 is left for each file, and with pipelining 1 for all.

::::example{#ex-time level="medium" title="Four objects in every mode" depth="quick"}
N = 4 small objects on one server, address known. Find the time in each mode, with k = 2 for the parallel one.

:::step{why="The HTML must arrive before the objects are known."}
Every mode begins with 2 RTT.
:::

:::step{why="Only the second part depends on the mode."}
Objects: 8, then 2 · 2 = 4, then 4, then 1.
:::

:::answer
**10, 6, 6 and 3 RTT.**
:::
::::

**Spot it:** RTT is given, files are “small”, “negligible transmission time”.

:::trick{#trick-two-plus title="Two, plus the rest" depth="quick"}
Write 2 for the page, then only the objects: 2 for each batch without, 1 for each batch with an open connection.

- **Works when:** files are small and all on one server.
- **Fails when:** a sending time is given. Then each file adds its own.
- **Example:** 9 objects, 3 at a time, non-persistent: 2 + 2 · 3 = 8.
:::

:::trick{#trick-compare title="One block or two?" depth="quick"}
To compare k parallel connections with one open connection, compare $2\lceil N/k\rceil$ with N. The 2 for the page is on both sides.

- **Works when:** the open connection does not pipeline.
- **Fails when:** it does. Its objects take 1 RTT, and nothing is faster.
- **Example:** N = 10: k = 2 is a tie, k = 3 wins with 8.
:::

::::example{#ex-time-batch view="row" level="easy" title="The last batch is not full" adds="a batch costs its 2 RTT even with a free place" depth="quick"}
5 objects, non-persistent, 2 at a time. How many RTT?

:::step{why="Batches of 2, 2 and 1."}
⌈5/2⌉ = 3 batches of 2 RTT.
:::

:::answer
2 + 6 = **8 RTT**
:::

:::machine{#fig-ex-time-batch spec="cn-12-ex-time-batch" depth="quick"}
:::
::::

::::example{#ex-time-both view="row" level="medium" title="Persistent and parallel" adds="the first connection already works while the others are being opened" depth="quick"}
5 objects, 3 persistent connections, no pipelining. How many RTT?

:::step{why="The connection that brought the page is open."}
RTT 3: object 1 on it, while two more connections open.
:::

:::step{why="Now all three carry one request in each RTT."}
RTT 4: objects 2, 3, 4. RTT 5: object 5.
:::

:::answer
**5 RTT** in all.
:::

:::machine{#fig-ex-time-both spec="cn-12-ex-time-both" depth="quick"}
:::
::::

::::example{#ex-time-send view="row" level="gate" title="Files that take time to send" adds="a sending time is added once for each file" depth="quick"}
RTT 100 ms. The HTML and its 2 objects each take 80 ms to send. Compare non-persistent, one by one, with persistent without pipelining.

:::step{why="Each file: connect, ask, receive."}
Non-persistent: 3 · (200 + 80) = 840 ms.
:::

:::step{why="Connect once. Then each file costs one RTT and its sending time."}
Persistent: 100 + 3 · (100 + 80) = 640 ms.
:::

:::answer
**840 ms and 640 ms.** The difference is two handshakes.
:::
::::

:::practice{id="nx-cn-12-03-q03" view="row" title="How many connections beat one?" depth="quick"}
:::
:::practice{id="nx-cn-12-03-q04" view="row" title="Time saved by an open connection" depth="quick"}
:::

## True or false about HTTP

**Picture it:** you log in to a shop, and the next click still knows you. So the server must remember you, one would think. HTTP itself does not. The browser says it again with every request, in a cookie.

HTTP is text. Read one exchange once, and most statements are decided.

:::machine{#fig-read spec="cn-12-http-read" depth="quick"}
:::

**Rule:** HTTP is **stateless**: each request stands alone. HTTP/1.1 keeps connections open by default and allows
**pipelining**: send the next request before the last answer is there. Answers come back **in order**.

::::example{#ex-true level="easy" title="Only the header, please" depth="quick"}
A program wants to know whether a link still works, without loading the file. Which method does it use?

:::step{why="GET would bring the whole file."}
HEAD asks for the same answer without its body.
:::

:::answer
**HEAD.** 200 means the file is there, 404 that it is not.
:::
::::

**Spot it:** “which statements about HTTP are true?”, HTTP 1.1, methods and codes.

:::trick{#trick-carries title="HTTP carries, HTML describes" depth="quick"}
Ask whether the statement is about bringing a file or about what is in it. Bringing is HTTP. Headings, links and layout are HTML.

- **Works when:** the statement mixes up the two.
- **Fails when:** it is about the header of a message, such as its length or type. That is HTTP, although it describes the file.
- **Example:** “HTTP says where a picture stands on the page”: false.
:::

::::example{#ex-true-codes view="row" level="easy" title="Four codes to know" adds="the first digit of a code tells the kind of result" depth="quick"}
What do 200, 301, 304 and 404 say?

:::step{why="2 is success, 3 means go or look elsewhere, 4 is a mistake in the request, 5 a failure of the server."}
Read the first digit.
:::

:::answer
200 here it is · 301 it has moved for good · 304 your copy is still right · 404 no such file.
:::

:::machine{#fig-ex-true-codes spec="cn-12-ex-true-codes" depth="quick"}
:::
::::

::::example{#ex-true-cookie view="row" level="medium" title="How does a shop remember me?" adds="cookies add memory on top of a protocol that has none" depth="quick"}
HTTP is stateless. How can a shop know what is in your basket?

:::step{why="The server chooses a number and sends it once."}
The answer has the line `Set-Cookie: id=718`.
:::

:::step{why="The browser sends it back with every request to this site."}
Each request has `Cookie: id=718`, and the server looks it up.
:::

:::answer
The memory is in the browser and the shop's database. **HTTP itself stays stateless.**
:::

:::machine{#fig-ex-true-cookie spec="cn-12-ex-true-cookie" depth="quick"}
:::
::::

::::example{#ex-true-order view="row" level="gate" title="The fast answer has to wait" adds="pipelined answers keep the order of the requests" depth="quick"}
Two requests are pipelined at the same moment. The server needs 90 ms to prepare the first answer and 10 ms for the second. After how long can it start to send each?

:::step{why="Both are prepared at the same time, but the order is fixed."}
The first starts at 90 ms. The second is ready at 10 ms and waits.
:::

:::answer
**90 ms, and the second right after the first.** One slow file holds up all behind it.
:::
::::

:::pyq{id="cse-2026-1-cs-9" view="row" title="What does HTTP 1.1 make possible?" tests="fig-read,ex-count-servers" depth="quick"}
:::
:::pyq{id="it-2004-it-24" view="row" title="Which statement is false?" tests="fig-read,trick-carries" depth="quick"}
:::
:::practice{id="nx-cn-12-03-q05" view="row" title="Four claims about an exchange" depth="quick"}
:::
:::practice{id="nx-cn-12-03-q06" view="row" title="Pipelining or parallel?" depth="quick"}
:::

## What does a cache save?

**Picture it:** in the morning 100 students of a hostel open the same page. The same picture crosses the slow line to the Internet 100 times. If a machine in the hostel kept a copy, once would be enough.

A **web cache** keeps copies near the users. A fresh copy is given out at once. An old one is checked with a **conditional GET**:
“send it only if it has changed”.

:::machine{#fig-cache spec="cn-12-http-cache" depth="quick"}
:::

:::machine{#fig-mean spec="cn-12-http-mean" depth="quick"}
:::

**Rule:** with hit ratio h, $T = h\,T_{hit} + (1-h)\,T_{miss}$, and only the share $1-h$ of the traffic
crosses the link to the Internet.

In words: of 100 requests, h of them are quick and the rest are slow, and T is the average. Even h = 0.4 takes 40% of the load off the line, and a line that is less full also gets quicker.

::::example{#ex-cache level="easy" title="The average request" depth="quick"}
A hit takes 10 ms, a miss 210 ms, and 60% of the requests are hits. What is the mean time?

:::step{why="Of 10 requests, 6 are hits and 4 are misses."}
6 · 10 + 4 · 210 = 900 ms for ten.
:::

:::answer
**90 ms.**
:::
::::

**Spot it:** “proxy”, “hit ratio”, “If-Modified-Since”, 304.

:::trick{#trick-miss-share title="Pay the extra only for misses" depth="quick"}
Every request pays the hit time. Misses pay the difference on top: $T = T_{hit} + (1-h)(T_{miss} - T_{hit})$.

- **Works when:** both times are given in full.
- **Fails when:** the miss time does not include the way to the cache. Then add $(1-h)\,T_{miss}$ without subtracting.
- **Example:** 10 + 0.4 · 200 = 90 ms.
:::

::::example{#ex-cache-fresh view="row" level="easy" title="Fresh, or old?" adds="freshness is counted from the last check" depth="quick"}
A copy is fresh for 20 s. The same file is wanted at 0 s, 15 s and 25 s, and it never changes. What happens each time?

:::step{why="Nothing is stored at first. At 15 s the copy is 15 s old."}
0 s: miss. 15 s: hit.
:::

:::step{why="25 s is past 20 s, so the cache must ask."}
25 s: conditional GET, 304.
:::

:::answer
The file crosses the link **once**.
:::

:::machine{#fig-ex-cache-fresh spec="cn-12-ex-cache-fresh" depth="quick"}
:::
::::

::::example{#ex-cache-edit view="row" level="medium" title="A copy can be out of date" adds="a fresh copy is given out even when the original has changed" depth="quick"}
A copy is fresh for 20 s. It is taken at 0 s, the file is edited at 5 s, and wanted again at 12 s and 30 s. Who gets the old file?

:::step{why="At 12 s the copy still counts as fresh, so nobody asks."}
12 s: a hit, with the **old** file.
:::

:::step{why="At 30 s the cache asks, and the server sees the change."}
30 s: 200 with the new file.
:::

:::answer
The reader at **12 s**.
:::

:::machine{#fig-ex-cache-edit spec="cn-12-ex-cache-edit" depth="quick"}
:::
::::

::::example{#ex-cache-link view="row" level="gate" title="A cache instead of a faster link" adds="the load of the outgoing link falls with the share of misses" depth="quick"}
A campus asks for 40 files of 300 kbit each second over a 15 Mbps link. How busy is the link, and how busy with a cache of hit ratio 0.4?

:::step{why="Files a second times bits in a file, divided by the rate."}
40 · 0.3 / 15 = 0.8.
:::

:::step{why="Hits do not leave the campus."}
0.6 · 0.8 = 0.48.
:::

:::answer
**80%, then 48%.** The queue at the link almost disappears.
:::
::::

:::practice{id="nx-cn-12-03-q07" view="row" title="Which hit ratio is needed?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- N objects: N + 1 files, N + 1 requests.
- Connections: N + 1 non-persistent, or one for each server.
- Time in RTT: 2 for the page. Objects: 2N, 2⌈N/k⌉, N, or 1 with pipelining.
- HTTP/1.1: open by default, pipelining allowed, answers in order.
- Stateless. Cookies put the memory outside the protocol.
- HTTP carries files; HTML describes the page.
- Cache: every request pays the hit time, misses pay the rest. 304 saves the file, not the round trip.
:::

Next: [email and FTP](lesson:email-and-ftp), two older ways to move files and messages.
