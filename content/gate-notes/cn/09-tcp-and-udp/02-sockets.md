---
id: sockets
subject: cn
chapter: tcp-and-udp
title: Sockets
order: 2
prerequisites: [ports-and-udp]
pyq_topics: [cn/transport]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run is described by client/src/motion/network/transport/doors.ts; every answer is worked out again by _checks/cn/_ch09_sockets.py, with real sockets of the machine that runs it."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against POSIX.1-2017 (connect, listen, accept) and the Linux manual pages socket(7), tcp(7), udp(7), listen(2)."
updated: "2026-12-24"
---

You write your first server. It starts, you open the browser, and the browser says “connection refused”. The code looks right. Which small step is missing?

**In the GATE 2027 syllabus.** The questions are short: one call, one effect.

:::why{#why}
- **The problem:** You know ports and segments now. But a program cannot touch the network card. It must ask the operating system.
- **The obvious way:** One single call: “send these bytes to that machine”.
- **Where it hurts:** The other machine must be ready *before* the bytes come, and it does not know who will come. A server with 1,000 visitors also has to keep their data apart.
- **The idea:** Split the work into small calls. One side prepares and waits, the other side calls. Each call does exactly one thing.
:::

:::terms{#terms}
- **Kernel:** The heart of the operating system. It owns the network card and does the work of TCP.
- **System call:** A request of a program to the kernel, such as `connect`.
- **Socket:** The end of a connection, as the program sees it. It is used like an open file.
- **Server and client:** The server waits to be called. The client calls.
- **Active, passive:** An active socket calls others. A passive one only waits for calls.
- **To block:** The call does not return until something has happened. The program stands still in the meantime.
:::

## Before anyone can call you

A server is like a clinic with a telephone. Its number must exist before the first patient dials.

:::machine{#fig-clinic spec="cn-09-story-clinic" depth="quick"}
:::

- The clinic did three things **before** the call: get a phone, get a number, switch it to waiting.
- You did one thing: dial.
- The receptionist came last. You were connected before they knew of you.

## Give each step its name

Build the server from nothing, and see what goes wrong if you stop early.

1. **Get a phone:** `socket`. *Stop here:* it has no number, so nobody can find it.
2. **Get a known number:** `bind`, for example to port 80. *Stop here:* callers are refused, because the phone does not take calls.
3. **Switch to waiting:** `listen`. *Stop here:* callers get through, but nobody ever talks to them.
4. **Take the next caller:** `accept`. It gives you a **new** socket for this one caller. The old one keeps waiting.

The client needs only `socket` and `connect`. After that both sides `send` and `recv`, and `close` hangs up.

:::intuition{#picture title="Keep this picture" depth="quick"}
One socket at the front desk, and one more for every guest. The front desk never talks to anyone. It only passes guests on. Your message always goes through the socket that belongs to that guest.
:::

:::world{#world}
- **Try it:** `python3 -m http.server 8000` starts a small web server. Open `localhost:8000` in the browser and stop the program again: now the connection is refused.
- **“Address already in use”:** This message comes from `bind`. Another socket still holds the port.
- **Every language:** Python, Java, C and Go wrap the same calls, sometimes two in one.
:::

## The order of the calls

**Picture it:** you get four calls in a mixed order and must sort them. Do not learn the list by heart. Ask of each call what it **needs**: which thing must exist already before this one makes sense?

:::machine{#fig-calls spec="cn-09-calls" depth="quick"}
:::

**Rule:** server: socket, **bind, listen, accept**, recv and send, close. Client: socket, **connect**, send and recv, close.

Each call needs what the one before it made: a port before you listen there, a queue before you take from it, a connection before you read. The client needs no bind. Nobody has to find it, so the kernel gives it any free port.

::::example{#ex-order level="medium" title="Find the missing call" depth="quick"}
A server program calls socket, bind, accept, recv. The third call returns with an error. Which call is missing, and where?

:::step{why="accept takes a finished connection out of a queue."}
Only a listening socket has such a queue.
:::

:::step{why="The queue belongs to a port."}
listen comes after bind.
:::

:::answer
**listen**, between bind and accept.
:::
::::

**Spot it:** “correct order in which a server must invoke”, with bind, listen, accept, recv.

:::trick{#trick-needs title="What does it need?" depth="quick"}
Do not learn the order by heart. Ask of each call what must exist: recv needs a connection, accept a queue, listen a port.

- **Works when:** the server uses TCP.
- **Fails when:** it uses UDP. There is no queue of connections: socket, bind, recvfrom.
- **Example:** accept in front of listen is out at once: three options of a GATE question fall.
:::

::::example{#ex-calls-accept view="row" level="easy" title="accept comes too early" adds="a call that fails without a packet" depth="quick"}
The server calls accept on a socket that is bound but does not listen. Does it wait?

:::step{why="There is no queue it could wait for."}
It returns at once, with an error.
:::

:::answer
**No.** It fails, and no client is involved.
:::

:::machine{#mv-calls-accept spec="cn-09-ex-calls-accept" depth="quick"}
:::
::::

::::example{#ex-calls-no-bind view="row" level="medium" title="A server without bind" adds="listen works, but at a port that nobody knows" depth="quick"}
A server forgets bind and calls listen. A client connects to port 80. What happens?

:::step{why="The kernel gives a socket without a port any free one."}
The server listens, at a random port.
:::

:::step{why="Nobody waits at port 80."}
The client gets RST.
:::

:::answer
listen succeeds; **connect fails**.
:::

:::machine{#mv-calls-no-bind spec="cn-09-ex-calls-no-bind" depth="quick"}
:::
::::

::::example{#ex-order-udp view="row" level="gate" title="Two servers, two lists" adds="UDP needs fewer calls" depth="quick"}
Which calls does a UDP server need before it can receive its first datagram, and which TCP calls have no meaning there?

:::step{why="Clients must find it, so it needs a port."}
socket, bind, then recvfrom.
:::

:::step{why="No connection is made, so none can wait in a queue."}
listen and accept return an error on a UDP socket.
:::

:::answer
**socket, bind**. No **listen**, no **accept**.
:::
::::

:::pyq{id="cse-2015-2-cs-20" view="row" title="accept, bind, listen, recv in order" tests="trick-needs" depth="quick"}
:::
:::practice{id="nx-cn-09-02-q01" view="row" title="Order for a TCP server" depth="quick"}
:::

## Which call does what?

**Picture it:** a program runs step by step, and next to it you watch the cable. At which line does the first packet appear? Most people guess `socket` or `listen`.

Most calls only change a note in the kernel. Look at the wire in the figure: it stays empty until connect.

:::machine{#fig-get-open spec="cn-09-get-open" depth="quick"}
:::

| Call | In the kernel | On the wire |
|---|---|---|
| socket | an active socket, without a port | nothing |
| bind | the port is written in | nothing |
| listen | the socket becomes **passive** | nothing |
| connect | a free port, if there is none yet | **SYN** |
| accept | a connection leaves the queue | nothing |
| close | the connection ends when all data is sent | **FIN** |

**Rule:** connect sends the SYN. listen makes the socket passive. Neither job belongs to any other call.

::::example{#ex-which-call level="medium" title="Name the call" depth="quick"}
A packet viewer shows a SYN, then a SYN+ACK. Which calls caused them, and in which program?

:::step{why="Only one call sends a SYN."}
connect, in the client.
:::

:::step{why="The kernel answers for every passive socket, without the program."}
No call at that moment: listen, long before, made it possible.
:::

:::answer
SYN: **connect**. SYN+ACK: the server's **kernel**.
:::
::::

**Spot it:** “which call results in the sending of SYN”, “converts an active socket into a passive one”.

:::trick{#trick-one-job title="One call, one job" depth="quick"}
connect: SYN. listen: passive. bind: port. accept: new socket. close: FIN. Match the word in the question.

- **Works when:** the socket is a TCP socket.
- **Fails when:** it is a UDP socket. There connect sends nothing at all.
- **Example:** “converts an active socket into a passive one”: listen.
:::

::::example{#ex-calls-no-listen view="row" level="easy" title="bind without listen" adds="a taken port is not an open port" depth="quick"}
A server calls socket and bind(80), but not listen. A client calls connect. What does it get?

:::step{why="The socket is still active."}
For the kernel nobody waits at port 80.
:::

:::answer
**RST**: connection refused.
:::

:::machine{#mv-calls-no-listen spec="cn-09-ex-calls-no-listen" depth="quick"}
:::
::::

::::example{#ex-call-blocks view="row" level="medium" title="Which calls wait?" adds="calls that depend on the other side" depth="quick"}
Which of these can put a program to sleep: bind, listen, accept, connect, recv?

:::step{why="bind and listen only write notes in their own kernel."}
They return at once.
:::

:::step{why="The others need something from the other side: a client, a SYN+ACK, data."}
They wait until it is there.
:::

:::answer
**accept, connect, recv**.
:::

:::machine{#mv-call-blocks spec="cn-09-ex-call-blocks" depth="quick"}
:::
::::

::::example{#ex-call-sockets view="row" level="gate" title="How many sockets now?" adds="accept makes a new socket each time" depth="quick"}
A server calls socket once, then bind, listen, and accept five times with success. It closes two of the connections. How many sockets does the program still
hold?

:::step{why="accept returns a new socket; the first one goes on listening."}
1 + 5 = 6.
:::

:::step{why="Two are closed."}
6 − 2 = 4.
:::

:::answer
**4**: three connections and the listening socket.
:::
::::

:::pyq{id="cse-2014-2-cs-24" view="row" title="From active to passive" tests="trick-one-job" depth="quick"}
:::
:::pyq{id="cse-2008-cs-17" view="row" title="Which call sends SYN?" tests="trick-one-job" depth="quick"}
:::
:::practice{id="nx-cn-09-02-q02" view="row" title="Calls and segments" depth="quick"}
:::

## connect before accept

**Picture it:** the server program has called `listen` and is now busy with something else for ten seconds. In this time a client calls `connect`. Does the client have to wait?

Who shakes hands, the program or its kernel? The kernel. So the program may be late.

:::machine{#fig-queue spec="cn-09-queue" depth="quick"}
:::

**Rule:** after listen, connect succeeds as long as the queue has a free place. accept only takes a finished connection out.

::::example{#ex-queue level="medium" title="The server is late" depth="quick"}
A server calls listen at 0 ms and accept at 500 ms. A client calls connect at 100 ms. RTT is 60 ms. When do connect and accept return?

:::step{why="The kernel answers the SYN at once."}
connect returns at 160 ms.
:::

:::step{why="The connection has been ready since 190 ms."}
accept finds it and returns at once, at 500 ms.
:::

:::answer
**160 ms** and **500 ms**. The two calls never meet.
:::
::::

**Spot it:** “the server has not executed any accept”, “preempted after listen”.

:::trick{#trick-kernel title="Program or kernel?" depth="quick"}
Strike out the words “the server program”. Can the server's kernel do it alone? SYN+ACK, ACK, storing data: yes.

- **Works when:** the socket already listens and its queue has room.
- **Fails when:** the queue is full. Then connect waits, because its SYN gets no answer.
- **Example:** no accept yet: connect still returns successfully.
:::

::::example{#ex-queue-two view="row" level="easy" title="Two clients, no accept" adds="the queue holds several clients" depth="quick"}
The queue has two places. Two clients connect while the server program does something else. Do both calls return?

:::step{why="Each finished connection takes one place."}
Two places, two clients.
:::

:::answer
**Yes**, both. The first accept later returns the first client.
:::

:::machine{#mv-queue-two spec="cn-09-ex-queue-two" depth="quick"}
:::
::::

::::example{#ex-queue-full view="row" level="medium" title="A third client" adds="a full queue makes connect wait" depth="quick"}
The same queue is full, and a third client calls connect. What does it see?

:::step{why="The kernel has no place, so it does not answer the SYN."}
The client's kernel sends the SYN again after a while.
:::

:::step{why="As soon as accept frees a place, the next SYN succeeds."}
Until then connect waits.
:::

:::answer
connect **waits**. It gets no RST: the server is there, only busy.
:::

:::machine{#mv-queue-full spec="cn-09-ex-queue-full" depth="quick"}
:::
::::

::::example{#ex-queue-send view="row" level="gate" title="Data before accept" adds="the kernel also keeps the data" depth="quick"}
The client's connect returns, it sends 300 bytes and closes. Only then the server calls accept and recv. What does it get?

:::step{why="The kernel has acknowledged and stored the 300 bytes."}
accept returns the connection.
:::

:::step{why="The FIN stands behind the data."}
recv returns 300 bytes, and the next recv returns 0: the end.
:::

:::answer
**All 300 bytes**, then the end of the stream.
:::
::::

:::pyq{id="cse-2008-cs-59" view="row" title="The server stops after listen" tests="trick-kernel" depth="quick"}
:::
:::practice{id="nx-cn-09-02-q03" view="row" title="Before the first accept" depth="quick"}
:::

## Connected UDP

**Picture it:** a program talks to one DNS server all day. With each `sendto` it names the same address again, and it would also take a datagram from any stranger. Can it fix the other side once?

UDP has no connection. connect on a UDP socket only writes down one other side.

:::machine{#fig-peer spec="cn-09-peer" depth="quick"}
:::

**Rule:** a connected UDP socket has **one** other side at a time. connect may be called again, and it sends nothing.

::::example{#ex-peer level="medium" title="What changes?" depth="quick"}
A UDP socket is connected to B. Which of these still work: send without an address, receiving from C, connect to C?

:::step{why="The kernel knows the other side."}
send works, to B.
:::

:::step{why="Only packets from B are handed over."}
Nothing comes from C.
:::

:::step{why="connect just overwrites the note."}
connect to C works.
:::

:::answer
**send** and **connect**; not receiving from C.
:::
::::

**Spot it:** “connected UDP socket”, “connect on a UDP socket”.

:::trick{#trick-note title="connect = a line in a notebook" depth="quick"}
For UDP, think of a notebook with one line. A new connect writes over it.

- **Works when:** the socket is a UDP socket.
- **Fails when:** it is a TCP socket that is connected. A second connect gives an error.
- **Example:** “several peers at the same time”: no, there is only one line.
:::

::::example{#ex-peer-again view="row" level="easy" title="B, then C" adds="the second connect replaces the first" depth="quick"}
connect(B), send, connect(C), send, send. How many datagrams does each one get, and how many packets did the two connects cause?

:::step{why="The first send goes to B, the other two to C."}
1 and 2.
:::

:::answer
B **1**, C **2**; the connects caused **none**.
:::

:::machine{#mv-peer-again spec="cn-09-ex-peer-again" depth="quick"}
:::
::::

::::example{#ex-peer-none view="row" level="medium" title="Back to everybody" adds="the note can be wiped out" depth="quick"}
After connect(B), a program wants to receive from anybody again, with the same socket. Is that possible?

:::step{why="connect with the address family AF_UNSPEC clears the line."}
The port of the socket stays the same.
:::

:::answer
**Yes**, on Linux and in POSIX.
:::

:::machine{#mv-peer-none spec="cn-09-ex-peer-none" depth="quick"}
:::
::::

::::example{#ex-peer-error view="row" level="gate" title="Nobody at that port" adds="errors find their way to a connected socket" depth="quick"}
A UDP program sends to a port at which nobody waits. The machine there answers with the ICMP message “port unreachable”. Does the program hear of it?

:::step{why="Connected: the kernel can match the message with this one other side."}
The next send or recv returns an error.
:::

:::step{why="Not connected: the socket may have written to many."}
On Linux the error is not reported by default.
:::

:::answer
With **connect** yes, without it usually no.
:::
::::

:::pyq{id="cse-2017-2-cs-18" view="row" title="Two statements about connected UDP" tests="trick-note" depth="quick"}
:::
:::practice{id="nx-cn-09-02-q04" view="row" title="A connected UDP socket" depth="quick"}
:::
:::practice{id="nx-cn-09-02-q05" view="row" title="connect on TCP and on UDP" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- Server: socket, bind, listen, accept, recv. Client: socket, connect, send.
- Only connect sends SYN. Only listen makes a socket passive.
- accept returns a new socket with the same local port; the old one goes on listening.
- The kernel shakes hands. connect returns before accept is called, if the queue has room.
- accept, connect and recv can wait; bind and listen never do.
- Connected UDP: one other side at a time, no packet sent, connect may be repeated.
:::

Next: [The TCP segment](lesson:tcp-segment).
