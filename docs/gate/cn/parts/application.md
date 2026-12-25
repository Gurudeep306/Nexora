# Computer Networks: application layer and security (draft outline)

Written before the shared course structure was settled. Lesson numbers and folders come from it; the slugs below are
proposals. The bar is `docs/gate/toc/BENCHMARK.md`. Every key and formula here is worked out in
`content/gate-notes/_checks/cn/app_formulas.py`, `app_pyqs.py` and `security_pyqs.py`.

## Scope

The official [GATE 2027 syllabus](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf) names
only "DNS and HTTP" here. Email, FTP and security are taught shortly because old papers ask them.

| Lesson | Scope | Categories | PYQs |
|---|---|---|---|
| `app-models` · Programs that talk | GATE support | 3 | 5 |
| `dns` · From a name to an address | GATE 2027 | 4 | 2 |
| `http` · Asking for a page | GATE 2027 | 4 | 4 |
| `http-timing` · How long does a page take? | GATE 2027 | 4 | 1 |
| `email` · Mail is pushed, then pulled | GATE support | 2 | 3 |
| `ftp` · Two connections | GATE support | 2 | 2 |
| `network-security` · Keys, signatures, firewalls | GATE support | 5 | 18 |
| `page-load` · What happens when you open a page | GATE 2027 | 1 | 3 |
| | | **25** | **38** |

`cse-2015-2-cs-20` (socket calls) belongs to the transport part.

## `app-models` · Programs that talk

A host may run many programs. The IP address finds the host, the **port** finds the program.

| Category | The animation | PYQs |
|---|---|---|
| Which transport does it use, and which port? | Messages fall down a chute marked 80, 53, 25, 21…; TCP ones first draw a connection, UDP ones just go. The reader drops a protocol and sees where it lands | `cse-2007-cs-20` `cse-2010-cs-16` |
| Does the server remember you? | The same two requests to an HTTP and a POP3 server; the notebook beside the server stays empty or fills up. Then the server restarts | `cse-2016-1-cs-25` `it-2007-cs-69` |
| Client-server or peer-to-peer? | One file for N people: one server sends N copies; peers pass on pieces. The reader sets N and both clocks run | `it-2008-it-20` |

- Rule for ports: HTTP 80, HTTPS 443, DNS 53, SMTP 25, POP3 110, IMAP 143, FTP 21 and 20, Telnet 23, DHCP 67 and 68.
- Derivation, time to give a file of F bits to N peers. Server alone: it must send NF bits, and the slowest peer must
  receive F, so $\max(NF/u_s,\ F/d_{min})$. With peers: every bit leaves the server once, and all uploads together carry
  NF bits: $\max(F/u_s,\ F/d_{min},\ NF/(u_s + \sum u_i))$. These are lower bounds that ideal splitting reaches.
- Trick: a protocol with a login or an order of commands keeps state. Works when: the state lives in the application.
  Fails when: the option is TCP: it has state, but it is not an application protocol (2016).
- Trap: ping has no port and no server program; ICMP answers inside the operating system.

## `dns` · From a name to an address

| Category | The animation | PYQs |
|---|---|---|
| Iterative or recursive: who asks whom? | The name `www.example.com` is cut at its dots, right to left. In iterative mode the resolver runs to each server and comes back with a signpost; in recursive mode the question is handed on and the answer comes back through everybody. One switch | — |
| Count the queries and the time | The reader types a name, marks the zones and what is cached; each pair ticks a counter, each RTT moves the clock | `cse-2022-cs-25` |
| What is in the cache? | A cache as a table with TTLs running down; a second name in the same zone skips the first steps | — |
| Records, and names from addresses | A zone file is opened at A, AAAA, NS, CNAME, MX, PTR; an address is turned round to walk `in-addr.arpa` | `it-2005-cs-77` |

- Idea: no server knows everything, but every server knows whom to ask next.
- Derivation: the resolver asks one server per **zone** on the way: root, then each delegated zone. With d zones and
  nothing cached: d pairs and d RTT. A resolver on another machine adds one pair and one RTT for the host. If the zone at
  depth c is already known, the first c pairs disappear.
- Trap: 4 pairs for `www.gate.org.in` in 2022 (root, `in`, `org.in`, `gate.org.in`), but 3 RTT in 2023, because that
  question itself says "3-tier". Count zones; never count dots blindly: `mail.cs.example.edu` needs one step fewer when
  `cs` is not a zone of its own.
- Trap: recursion does not reduce the number of messages. It moves the work from the resolver to the servers.
- Why UDP: one small question, one small answer; a connection would add an RTT. TCP for zone transfers and for answers
  that do not fit.

## `http` · Asking for a page

| Category | The animation | PYQs |
|---|---|---|
| Read a request and a response | A real exchange, line by line, each line opening its meaning; the reader edits the request and the answer changes (200, 301, 304, 404) | `it-2004-it-24` |
| How many requests, how many connections? | The page is a tree: HTML at the root, objects below. Each node becomes a GET; pipes open and close | `cse-2014-2-cs-28` `cse-2020-cs-25` `cse-2026-1-cs-9` |
| Remembering a visitor: cookies | Two visitors, one server, a table of numbers; the second request carries the number | — |
| Caches and "has it changed?" | A proxy between browser and server: miss, hit, and the conditional GET that brings only a header back | — |

- Rule: N objects need N + 1 requests. Connections: N + 1 non-persistent, at least 1 persistent **for each server**.
- HTTP/1.1 keeps the connection open unless someone says `Connection: close`; pipelined answers come back in the order
  of the requests ([RFC 9112, §9.3](https://datatracker.ietf.org/doc/rfc9112)).
- Trap: pipelining does not let the browser ask for an image before it has the HTML that names it (2024).
- Trap: the text of a page is inside the HTML file: 5 images make 6 objects, not 7.
- Derivation, a cache with hit ratio h: $T = h\,T_{hit} + (1-h)\,T_{miss}$, counted request by request. The access link
  carries only the misses: load $= (1-h)\lambda L/R$. A 304 saves the sending time, not the RTT.

## `http-timing` · How long does a page take?

The main figure is a time-sequence drawing with one lane per connection. The reader sets N, the number of connections,
persistent or not, pipelining or not, and DNS steps. It is drawn from the simulator, never from the formula; the
formula stands beside it and must agree.

| Category | The animation | PYQs |
|---|---|---|
| One connection for each object | 2 RTT blocks laid end to end | — |
| Several at a time | Blocks stacked in k lanes; the last batch may be half empty | — |
| One connection kept open | The handshake blocks are pulled out; then the requests slide together (pipelining) | — |
| The whole question, from click to picture | DNS + connection + page + objects as four coloured lengths on one line | `cse-2023-cs-42` |

Time after the address is known, N small objects, one RTT as the unit, sending time ignored:

| Mode | Time | Why |
|---|---|---|
| Non-persistent, one by one | $2(N+1)$ | each file: 1 to connect, 1 to ask and receive |
| Non-persistent, k at a time | $2 + 2\lceil N/k\rceil$ | the HTML first, then batches |
| Persistent, no pipelining | $2 + N$ | connect once |
| Persistent, pipelining | $2 + 1 = 3$ | all objects are asked for together |
| Persistent, k connections | $3 + \lceil (N-1)/k\rceil$ for N ≥ 2, k ≥ 2 | the open connection works while the others connect |

If a file takes T to send and nothing is shared, add T for every file that is sent one after the other.

- Worked example, N = 8: 18, then 8 with k = 3, 10, 3, and 6 with three persistent connections.
- GATE 2023: 3 for DNS + 2 for the page. Then 10 objects: 2 × 2 = 4 (total 9), or 1 with pipelining (total 6).
- Trick: write the total as DNS + 2 + objects. Only the last part changes from option to option.
  Works when: files are small. Fails when: sending times are given; parallel connections then share the link.
- Trap: the third step of the handshake costs nothing here, since the request travels with it.

## `email` · Mail is pushed, then pulled

| Category | The animation | PYQs |
|---|---|---|
| Which protocol on which leg? | One mail from Asha's program to Ben's phone over four machines. Each leg lights its protocol: SMTP, SMTP, then POP3, IMAP or HTTP; webmail swaps the first and last leg | `cse-2011-cs-4` `cse-2019-cs-16` |
| Whose command is this? | The SMTP and POP3 talks, line by line, with the state of the server beside them; the reader pulls the cable before QUIT | `it-2005-cs-25` |

- SMTP: HELO or EHLO, MAIL FROM, RCPT TO, DATA, a dot alone, QUIT. TCP port 25.
- POP3 marks mail with DELE and removes it only after QUIT; a cut connection deletes nothing
  ([RFC 1939](https://www.rfc-editor.org/rfc/rfc1939.txt)). IMAP keeps folders and flags on the server.
- MIME is a format, not a protocol. Base64: $4\lceil n/3\rceil$ characters for n bytes, a third more.

## `ftp` · Two connections

| Category | The animation | PYQs |
|---|---|---|
| Control and data | A long pipe on port 21 for the talk; a new short pipe for every file, whose closing says "end of file" | `cse-2015-1-cs-17` |
| Active or passive: who opens the data connection? | The home router's NAT and a firewall stand in the way: active fails, passive goes through | `it-2006-cs-18` |

- Rule: connections of a session = 1 + the number of listings and files (stream mode).
- Active: the client says PORT, the **server** connects from port 20. Passive: the client says PASV and connects itself
  ([RFC 959](https://www.rfc-editor.org/rfc/rfc959.txt)).
- `PORT 192,168,1,10,19,137` means port 19 × 256 + 137 = 5001.
- "Out of band": commands and data on different connections. HTTP and SMTP are in band.

## `network-security` · Keys, signatures, firewalls

| Category | The animation | PYQs |
|---|---|---|
| Whose key, which key? | Two people, four keys. The message gets a padlock or a seal; a wrong key visibly fails. Secrecy uses the receiver's public key, a signature the sender's private key | `cse-2013-cs-13` `cse-2016-1-cs-52` `cse-2016-2-cs-23` `it-2004-it-25` |
| How many keys? | People as dots; a line for each pair, then two keys for each dot | `cse-2015-1-cs-21` `it-2008-it-70` |
| Compute RSA and Diffie–Hellman | The reader picks small primes; every power is worked out step by step with the remainder shown | `cse-2009-cs-46` `cse-2017-1-cs-44` `cse-2019-cs-54` `it-2005-cs-79` |
| Hashes | Texts of any length fall into a fixed number of boxes until two meet | `cse-2014-1-cs-24` `it-2006-cs-20` `it-2007-cs-15` `cse-2017-1-cs-15` |
| What can be seen, what can be blocked? | A packet opened layer by layer by a firewall; the reader writes a rule and sees which packets pass | `cse-2011-cs-2` `cse-2014-2-cs-27` `it-2007-cs-18` `it-2007-cs-70` |

- Rule: $n(n-1)/2$ secret keys, or $2n$ keys with public key cryptography.
- RSA: $n = pq$, $\varphi = (p-1)(q-1)$, $ed \equiv 1 \pmod{\varphi}$. Trap: modulo φ, never modulo n.
- Trick (2019): $p + q = n - \varphi + 1$, so p and q are the roots of $x^2 - (p+q)x + n$. 3007 and 2880 give
  128 and 31 × 97.
- Trap: a router in the middle never sees the MAC addresses of the two ends (2014).

## `page-load` · What happens when you open a page

| Category | The animation | PYQs |
|---|---|---|
| Put the packets in order | Cards for DNS, SYN, GET page, GET image: each needs something the one before brings; the reader orders them and the first impossible one says what it lacks | `cse-2014-1-cs-25` `cse-2016-2-cs-25` `cse-2024-1-cs-6` |

- Trick: ask of each packet "what must I already know to send it?". SYN needs an address, GET needs a connection, the
  image needs the page. Fails when: the answer is cached; then a step is simply missing.
- This lesson is the door to the finale: [`finale.md`](finale.md).
